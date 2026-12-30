import type { AuthTokens } from '../../schemas';

export interface TokenStorageAdapter {
  getTokens: () => Promise<AuthTokens | null> | AuthTokens | null;
  setTokens: (tokens: AuthTokens) => Promise<void>;
  clearTokens: () => Promise<void>;
  onSessionExpired?: () => Promise<void> | void;
}
