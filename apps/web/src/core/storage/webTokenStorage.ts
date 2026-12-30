import { authTokensSchema, type AuthTokens, type TokenStorageAdapter, useAuthStore } from '@homekeep/shared';

const TOKENS_KEY = 'homekeep.v1.tokens';

export const webTokenStorage: TokenStorageAdapter = {
  getTokens: () => {
    if (typeof window === 'undefined') return null;
    try {
      const raw = window.localStorage.getItem(TOKENS_KEY);
      if (!raw) return null;
      const parsed = authTokensSchema.safeParse(JSON.parse(raw));
      return parsed.success ? parsed.data : null;
    } catch {
      return null;
    }
  },
  setTokens: async (tokens: AuthTokens) => {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(TOKENS_KEY, JSON.stringify(tokens));
  },
  clearTokens: async () => {
    if (typeof window === 'undefined') return;
    window.localStorage.removeItem(TOKENS_KEY);
  },
  onSessionExpired: () => {
    useAuthStore.getState().clearSession();
  },
};
