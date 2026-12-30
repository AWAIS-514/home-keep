import { type AuthTokens, type TokenStorageAdapter, useAuthStore } from '@homekeep/shared';

import { clearAuthTokens, loadAuthTokens, saveAuthTokens } from './secureTokens';

let cachedTokens: AuthTokens | null = null;

export const mobileTokenStorage: TokenStorageAdapter = {
  getTokens: async () => {
    if (cachedTokens) return cachedTokens;
    cachedTokens = await loadAuthTokens();
    return cachedTokens;
  },
  setTokens: async (tokens: AuthTokens) => {
    cachedTokens = tokens;
    await saveAuthTokens(tokens);
  },
  clearTokens: async () => {
    cachedTokens = null;
    await clearAuthTokens();
  },
  onSessionExpired: () => {
    useAuthStore.getState().clearSession();
  },
};
