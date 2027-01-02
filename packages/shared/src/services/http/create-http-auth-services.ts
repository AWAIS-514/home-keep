import {
  changePasswordApi,
  createHouseholdApi,
  deleteAccountApi,
  exportDataApi,
  forgotPasswordApi,
  getMeApi,
  listHouseholdsApi,
  loginApi,
  logoutApi,
  mapBackendHousehold,
  mapBackendHouseholdSummary,
  registerApi,
  resendVerificationApi,
  resetPasswordApi,
  updateHouseholdApi,
  updateProfileApi,
  verifyEmailApi,
} from '../../api/http';
import { authKeys, householdsKeys } from '../../query';
import { useAuthStore, useHomeKeepDataStore } from '../../state';
import { getServiceErrorMessage, ServiceError } from '../service-error';
import type { AuthService } from '../services.types';
import type { HttpAuthServicesOptions } from './http-auth-services-options.types';

export function createHttpAuthServices({
  client,
  tokenStorage,
  queryClient,
  onSessionReady,
  onSessionCleared,
}: HttpAuthServicesOptions): AuthService {
  const clearLocalSession = async () => {
    await tokenStorage.clearTokens();
    queryClient.clear();
    useHomeKeepDataStore.getState().clearWorkspaceSnapshot();
    useAuthStore.getState().clearSession();
    await onSessionCleared?.();
  };

  return {
    restoreSession: async () => {
      const tokens = await tokenStorage.getTokens();
      if (!tokens?.accessToken) {
        useAuthStore.getState().clearSession();
        return;
      }
      try {
        const user = await queryClient.fetchQuery({
          queryKey: authKeys.me(),
          queryFn: () => getMeApi(client),
        });
        useAuthStore.getState().setSession(user);
        await onSessionReady?.(user);
      } catch {
        await clearLocalSession();
      }
    },
    signIn: async (email, password) => {
      try {
        const result = await loginApi(client, { email, password });
        await tokenStorage.setTokens(result.tokens);
        queryClient.setQueryData(authKeys.me(), result.user);
        useAuthStore.getState().setSession(result.user);
        await onSessionReady?.(result.user);
        return { ok: true, user: result.user };
      } catch (error) {
        return { ok: false, message: getServiceErrorMessage(error) };
      }
    },
    signUp: async (name, email, password) => {
      try {
        const result = await registerApi(client, { name, email, password });
        return { ok: true, message: result.message };
      } catch (error) {
        return { ok: false, message: getServiceErrorMessage(error) };
      }
    },
    verifyEmail: async (code, email) => {
      const targetEmail = email ?? useAuthStore.getState().user?.email;
      if (!targetEmail) {
        throw new ServiceError('invalid_input', 'Email address is required.');
      }
      const result = await verifyEmailApi(client, { email: targetEmail, code });
      await tokenStorage.setTokens(result.tokens);
      queryClient.setQueryData(authKeys.me(), result.user);
      useAuthStore.getState().setSession(result.user);
      await onSessionReady?.(result.user);
    },
    resendVerification: async (email) => {
      const targetEmail = email ?? useAuthStore.getState().user?.email;
      if (!targetEmail) {
        throw new ServiceError('invalid_input', 'Email address is required.');
      }
      return resendVerificationApi(client, targetEmail);
    },
    requestPasswordReset: async (email) => {
      try {
        const message = await forgotPasswordApi(client, { email });
        return { ok: true, message };
      } catch (error) {
        return { ok: false, message: getServiceErrorMessage(error) };
      }
    },
    resetPassword: async (email, code, newPassword) => {
      try {
        const message = await resetPasswordApi(client, { email, code, newPassword });
        return { ok: true, message };
      } catch (error) {
        return { ok: false, message: getServiceErrorMessage(error) };
      }
    },
    updateProfile: async (patch) => {
      const updated = await updateProfileApi(client, patch);
      queryClient.setQueryData(authKeys.me(), updated);
      useAuthStore.getState().updateProfile(updated);
      return updated;
    },
    completeOnboarding: async (profile, householdName) => {
      const trimmedHouseholdName = householdName.trim();
      const updated = await updateProfileApi(client, profile);
      if (trimmedHouseholdName) {
        const existingHouseholds = await listHouseholdsApi(client).catch(() => []);
        const savedHousehold = existingHouseholds[0]
          ? await updateHouseholdApi(client, existingHouseholds[0].id, trimmedHouseholdName)
          : await createHouseholdApi(client, trimmedHouseholdName);
        const mapped = mapBackendHousehold(savedHousehold);
        const nextList = await listHouseholdsApi(client).catch(() => [savedHousehold]);
        useHomeKeepDataStore.getState().updateWorkspace({
          householdId: mapped.id,
          householdName: mapped.name,
          members: mapped.members,
        });
        useHomeKeepDataStore.setState({
          households: nextList.map((h) => mapBackendHouseholdSummary(h, updated.id)),
        });
        await queryClient.invalidateQueries({ queryKey: householdsKeys.all });
      }
      const onboardedUser = { ...updated, onboarded: true };
      queryClient.setQueryData(authKeys.me(), onboardedUser);
      useAuthStore.getState().updateProfile(onboardedUser);
    },
    changePassword: async (currentPassword, newPassword) => {
      await changePasswordApi(client, { currentPassword, newPassword });
    },
    exportData: async () => {
      const remote = await queryClient.fetchQuery({
        queryKey: authKeys.exportData(),
        queryFn: () => exportDataApi(client),
      });
      const data = useHomeKeepDataStore.getState();
      return {
        exportedAt: remote.exportedAt,
        profile: remote.profile,
        records: {
          householdId: data.householdId,
          householdName: data.householdName,
          members: data.members,
          invitations: data.invitations,
          appliances: data.appliances,
          purchases: data.purchases,
          documents: data.documents,
          repairs: data.repairs,
          issues: data.issues,
          maintenance: data.maintenance,
          errorCodes: data.errorCodes,
          codeRequests: data.codeRequests,
          reminders: data.reminders,
          activities: data.activities,
          notifications: data.notifications,
        },
        otherHouseholds: [],
      };
    },
    deleteAccount: async (password) => {
      await deleteAccountApi(client, password ?? '');
      await clearLocalSession();
    },
    signOut: async () => {
      try {
        const tokens = await tokenStorage.getTokens();
        if (tokens?.accessToken) {
          await logoutApi(client);
        }
      } catch {
        // Local session must still clear even if the token already expired.
      } finally {
        await clearLocalSession();
      }
    },
  };
}
