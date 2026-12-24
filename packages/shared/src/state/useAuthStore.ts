import { create } from 'zustand';

import { mockUser } from '../api/mockData';
import {
  forgotPasswordInputSchema,
  registerInputSchema,
  resetPasswordInputSchema,
  signInInputSchema,
  type User,
  userSchema,
} from '../api/schemas';

export interface SessionStorageAdapter {
  getItem: (key: string) => Promise<string | null> | string | null;
  setItem: (key: string, value: string) => Promise<void> | void;
  removeItem: (key: string) => Promise<void> | void;
}

interface StoredAccount {
  user: User;
  password: string;
}

export interface AuthActionResult {
  ok: boolean;
  message?: string;
  user?: User;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isBootstrapped: boolean;
  accounts: Record<string, StoredAccount>;
  pendingResetEmail: string | null;
  pendingResetCode: string | null;
  setSession: (user: User) => void;
  signIn: (email: string, password: string) => AuthActionResult;
  signUp: (name: string, email: string, password: string) => AuthActionResult;
  requestPasswordReset: (email: string) => AuthActionResult;
  resetPassword: (email: string, code: string, newPassword: string) => AuthActionResult;
  updateProfile: (patch: Partial<User>) => void;
  deleteAccount: () => void;
  clearSession: () => void;
  markBootstrapped: () => void;
}

const DEFAULT_ACCOUNTS: Record<string, StoredAccount> = {
  [mockUser.email.toLowerCase()]: {
    user: mockUser,
    password: 'password123',
  },
};

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isBootstrapped: false,
  accounts: DEFAULT_ACCOUNTS,
  pendingResetEmail: null,
  pendingResetCode: null,

  setSession: (user) => set({ user, isAuthenticated: true, isBootstrapped: true }),

  signIn: (email, password) => {
    const parsed = signInInputSchema.safeParse({ email: email.trim(), password });
    if (!parsed.success) {
      return { ok: false, message: parsed.error.issues[0]?.message ?? 'Invalid sign-in details' };
    }
    const key = parsed.data.email.toLowerCase();
    const record = get().accounts[key];
    if (!record || record.password !== parsed.data.password) {
      return { ok: false, message: 'Incorrect email or password' };
    }
    set({ user: record.user, isAuthenticated: true, isBootstrapped: true });
    return { ok: true, user: record.user };
  },

  signUp: (name, email, password) => {
    const parsed = registerInputSchema.safeParse({
      name: name.trim(),
      email: email.trim(),
      password,
    });
    if (!parsed.success) {
      return { ok: false, message: parsed.error.issues[0]?.message ?? 'Invalid sign-up details' };
    }
    const key = parsed.data.email.toLowerCase();
    if (get().accounts[key]) {
      return { ok: false, message: 'An account with this email already exists' };
    }
    const newUser = userSchema.parse({
      id: `usr-${Date.now().toString(36)}`,
      name: parsed.data.name,
      email: parsed.data.email,
    });
    set((state) => ({
      accounts: { ...state.accounts, [key]: { user: newUser, password: parsed.data.password } },
      user: newUser,
      isAuthenticated: true,
      isBootstrapped: true,
    }));
    return { ok: true, user: newUser };
  },

  requestPasswordReset: (email) => {
    const parsed = forgotPasswordInputSchema.safeParse({ email: email.trim() });
    if (!parsed.success) {
      return { ok: false, message: parsed.error.issues[0]?.message ?? 'Enter a valid email' };
    }
    const key = parsed.data.email.toLowerCase();
    if (!get().accounts[key]) {
      return { ok: false, message: 'No account found for that email address' };
    }
    const code = '123456';
    set({ pendingResetEmail: parsed.data.email, pendingResetCode: code });
    return { ok: true, message: `Reset code sent to ${parsed.data.email} (demo code: ${code})` };
  },

  resetPassword: (email, code, newPassword) => {
    const parsed = resetPasswordInputSchema.safeParse({
      email: email.trim(),
      code: code.trim(),
      newPassword,
    });
    if (!parsed.success) {
      return { ok: false, message: parsed.error.issues[0]?.message ?? 'Invalid reset input' };
    }
    const state = get();
    const key = parsed.data.email.toLowerCase();
    const record = state.accounts[key];
    if (!record) {
      return { ok: false, message: 'Account not found' };
    }
    if (state.pendingResetCode && parsed.data.code !== state.pendingResetCode) {
      return { ok: false, message: 'Invalid verification code (use 123456)' };
    }
    set({
      accounts: {
        ...state.accounts,
        [key]: { ...record, password: parsed.data.newPassword },
      },
      pendingResetEmail: null,
      pendingResetCode: null,
    });
    return { ok: true, message: 'Password updated. You can now sign in.' };
  },

  updateProfile: (patch) =>
    set((state) => ({
      user: state.user ? { ...state.user, ...patch } : null,
    })),

  deleteAccount: () =>
    set((state) => {
      const nextAccounts = { ...state.accounts };
      if (state.user?.email) {
        delete nextAccounts[state.user.email.toLowerCase()];
      }
      return {
        accounts: nextAccounts,
        user: null,
        isAuthenticated: false,
        isBootstrapped: true,
      };
    }),

  clearSession: () => set({ user: null, isAuthenticated: false, isBootstrapped: true }),
  markBootstrapped: () => set({ isBootstrapped: true }),
}));
