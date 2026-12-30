import type { RequestInterceptor, TokenStorageAdapter } from '../types';
import { isPublicAuthPath } from './is-public-auth-path';

export function createAuthRequestInterceptor(storage: TokenStorageAdapter): RequestInterceptor {
  return async (config) => {
    if (isPublicAuthPath(config.url)) return config;
    const tokens = await storage.getTokens();
    if (tokens?.accessToken && !config.headers.has('Authorization')) {
      config.headers.set('Authorization', `Bearer ${tokens.accessToken}`);
    }
    return config;
  };
}
