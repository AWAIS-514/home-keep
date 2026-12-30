import { z } from 'zod';

import { DEMO_USERS, isDemoUser, mockHousehold, mockUser } from '../../api/mockData';
import {
  forgotPasswordInputSchema,
  householdNameSchema,
  profileInputSchema,
  registerInputSchema,
  resetPasswordInputSchema,
  signInInputSchema,
  type User,
  userSchema,
  type Workspace,
} from '../../api/schemas';
import { type AuthActionResult, useAuthStore, useHomeKeepDataStore } from '../../state';
import { setRegionSettings } from '../../utils';
import { getServiceErrorMessage, ServiceError } from '../service-error';
import type { AuthService, PasswordHasher } from '../services.types';
import { requireUser } from './serviceGuards';
import type { JsonStorage, WorkspaceStorage } from './workspaceStorage';

const ACCOUNTS_KEY = 'homekeep.v1.accounts';
export const SESSION_KEY = 'homekeep.v1.session';
const DEMO_PASSWORD = 'password123';
const DEMO_CODE = '123456';

const accountSchema = z.object({
  user: userSchema,
  // Missing only for the built-in demo accounts until its password is changed.
  credential: z.object({ salt: z.string(), hash: z.string() }).optional(),
});
const accountsSchema = z.record(accountSchema);
const sessionSchema = z.object({ email: z.string() });

type Account = z.infer<typeof accountSchema>;
type Accounts = z.infer<typeof accountsSchema>;

const toKey = (email: string): string => email.trim().toLowerCase();

const invalid = (error: z.ZodError): AuthActionResult => ({
  ok: false,
  message: error.issues[0]?.message ?? 'Check the details and try again',
});

export function createMockAuthService(
  storage: JsonStorage,
  workspaces: WorkspaceStorage,
  hasher: PasswordHasher,
): AuthService {
  const pendingResets = new Set<string>();

  const readAccounts = async (): Promise<Accounts> => ({
    ...Object.fromEntries(DEMO_USERS.map((user) => [toKey(user.email), { user }])),
    ...(await storage.read(ACCOUNTS_KEY, accountsSchema)),
  });

  const passwordMatches = async (account: Account | undefined, password: string) =>
    account?.credential
      ? hasher.verify(password, account.credential)
      : account !== undefined && isDemoUser(account.user.id) && password === DEMO_PASSWORD;

  const applyRegion = (user: User | null): void =>
    setRegionSettings(user && { locale: user.language, timeZone: user.timeZone });

  const saveUser = async (user: User): Promise<User> => {
    const accounts = await readAccounts();
    const key = toKey(user.email);
    await storage.write(ACCOUNTS_KEY, { ...accounts, [key]: { ...accounts[key], user } });
    applyRegion(user);
    useAuthStore.getState().updateProfile(user);
    return user;
  };

  const updateProfile: AuthService['updateProfile'] = async (patch) => {
    const current = requireUser();
    const parsed = profileInputSchema.partial().safeParse(patch);
    if (!parsed.success) {
      throw new ServiceError('invalid_input', invalid(parsed.error).message ?? '');
    }
    return saveUser({ ...current, ...parsed.data });
  };

  // Private data is loaded before the session is announced, and cleared before it ends.
  const openSession = async (user: User): Promise<AuthActionResult> => {
    applyRegion(user);
    await workspaces.open(user);
    await storage.write(SESSION_KEY, { email: user.email });
    useAuthStore.getState().setSession(user);
    return { ok: true, user };
  };

  const closeSession = (): void => {
    useAuthStore.getState().clearSession();
    workspaces.close();
    applyRegion(null);
  };

  const guarded = async (action: () => Promise<AuthActionResult>): Promise<AuthActionResult> => {
    try {
      return await action();
    } catch (error) {
      return { ok: false, message: getServiceErrorMessage(error) };
    }
  };

  return {
    restoreSession: async () => {
      await workspaces.loadKnowledgeBase();
      const session = await storage.read(SESSION_KEY, sessionSchema);
      const account = session ? (await readAccounts())[toKey(session.email)] : undefined;
      if (!account) {
        closeSession();
        return;
      }
      applyRegion(account.user);
      await workspaces.open(account.user);
      useAuthStore.getState().setSession(account.user);
    },

    signIn: (email, password) =>
      guarded(async () => {
        const parsed = signInInputSchema.safeParse({ email: email.trim(), password });
        if (!parsed.success) return invalid(parsed.error);
        const account = (await readAccounts())[toKey(parsed.data.email)];
        if (!account || !(await passwordMatches(account, password)))
          return { ok: false, message: 'Incorrect email or password' };
        return openSession(account.user);
      }),

    signInDemo: (role = 'owner') =>
      guarded(async () => {
        const id = mockHousehold.members.find((m) => m.role === role)?.userId;
        const demo = DEMO_USERS.find((u) => u.id === id) ?? mockUser;
        const account = (await readAccounts())[toKey(demo.email)];
        return openSession(account?.user ?? demo);
      }),

    signUp: (name, email, password) =>
      guarded(async () => {
        const parsed = registerInputSchema.safeParse({
          name: name.trim(),
          email: email.trim(),
          password,
        });
        if (!parsed.success) return invalid(parsed.error);
        const accounts = await readAccounts();
        const key = toKey(parsed.data.email);
        if (accounts[key]) {
          return { ok: false, message: 'An account with this email already exists' };
        }
        const user = userSchema.parse({
          id: `usr-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
          name: parsed.data.name,
          email: parsed.data.email,
        });
        const credential = await hasher.create(password);
        await storage.write(ACCOUNTS_KEY, { ...accounts, [key]: { user, credential } });
        return openSession(user);
      }),

    requestPasswordReset: async (email) => {
      const parsed = forgotPasswordInputSchema.safeParse({ email: email.trim() });
      if (!parsed.success) return invalid(parsed.error);
      const key = toKey(parsed.data.email);
      if ((await readAccounts())[key]) pendingResets.add(key);
      // Same reply either way, so the form does not reveal who has an account.
      return {
        ok: true,
        message: `If that account exists, a reset code is ready. No email is sent in this demo: use ${DEMO_CODE}.`,
      };
    },

    resetPassword: (email, code, newPassword) =>
      guarded(async () => {
        const parsed = resetPasswordInputSchema.safeParse({
          email: email.trim(),
          code: code.trim(),
          newPassword,
        });
        if (!parsed.success) return invalid(parsed.error);
        const accounts = await readAccounts();
        const key = toKey(parsed.data.email);
        const account = accounts[key];
        if (!account || !pendingResets.has(key) || parsed.data.code !== DEMO_CODE) {
          return { ok: false, message: 'Invalid or expired code. Request a new one.' };
        }
        const credential = await hasher.create(newPassword);
        await storage.write(ACCOUNTS_KEY, { ...accounts, [key]: { ...account, credential } });
        pendingResets.delete(key);
        return { ok: true, message: 'Password updated. You can now sign in.' };
      }),

    updateProfile,

    verifyEmail: async (code, email) => {
      if (code.trim() !== DEMO_CODE) {
        throw new ServiceError('invalid_input', 'That code is not right. Check it and try again.');
      }
      if (email) {
        const accounts = await readAccounts();
        const account = accounts[toKey(email)];
        if (!account) {
          throw new ServiceError('invalid_input', 'Verification code is invalid or has expired.');
        }
        const updatedUser = { ...account.user, emailVerified: true };
        await storage.write(ACCOUNTS_KEY, {
          ...accounts,
          [toKey(email)]: { ...account, user: updatedUser },
        });
        await openSession(updatedUser);
        return;
      }
      await saveUser({ ...requireUser(), emailVerified: true });
    },

    resendVerification: async (email) => {
      if (!email) {
        requireUser();
      }
      return `No email is sent in this preview: use ${DEMO_CODE}.`;
    },

    completeOnboarding: async (profile, householdName) => {
      const name = householdNameSchema.safeParse(householdName);
      if (!name.success) throw new ServiceError('invalid_input', invalid(name.error).message ?? '');
      const user = await updateProfile(profile);
      useHomeKeepDataStore.getState().renameHousehold(name.data);
      await saveUser({ ...user, onboarded: true });
    },

    changePassword: async (currentPassword, newPassword) => {
      const user = requireUser();
      const accounts = await readAccounts();
      const key = toKey(user.email);
      if (!(await passwordMatches(accounts[key], currentPassword))) {
        throw new ServiceError('invalid_input', 'Current password is not right.');
      }
      const parsed = registerInputSchema.shape.password.safeParse(newPassword);
      if (!parsed.success) {
        throw new ServiceError('invalid_input', invalid(parsed.error).message ?? '');
      }
      const credential = await hasher.create(newPassword);
      await storage.write(ACCOUNTS_KEY, { ...accounts, [key]: { user, credential } });
    },

    exportData: async () => {
      const profile = requireUser();
      const records = workspaces.read();
      const otherHouseholds: Workspace[] = [];
      for (const { id } of useHomeKeepDataStore.getState().households) {
        const other =
          id === records.householdId ? null : await workspaces.readAsMember(id, profile.id);
        if (other) otherHouseholds.push(other);
      }
      return { exportedAt: new Date().toISOString(), profile, records, otherHouseholds };
    },

    deleteAccount: async (password) => {
      const user = requireUser();
      const accounts = await readAccounts();
      const key = toKey(user.email);
      if (password !== undefined && !isDemoUser(user.id)) {
        if (!(await passwordMatches(accounts[key], password))) {
          throw new ServiceError('invalid_input', 'Password is incorrect.');
        }
      }
      const { [key]: _removed, ...remaining } = accounts;
      // May refuse, so it comes before anything else is taken away.
      await workspaces.removeUser(user);
      closeSession();
      await storage.write(ACCOUNTS_KEY, remaining);
      await storage.remove(SESSION_KEY);
    },

    signOut: async () => {
      closeSession();
      await storage.remove(SESSION_KEY);
    },
  };
}
