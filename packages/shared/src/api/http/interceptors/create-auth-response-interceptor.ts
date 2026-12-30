import axios, { type AxiosError, type AxiosInstance, type InternalAxiosRequestConfig } from 'axios';

import { AUTH_ENDPOINTS } from '../../constants';
import type { AuthTokens } from '../../schemas';
import type { ResponseInterceptor, TokenStorageAdapter } from '../types';
import { isPublicAuthPath } from './is-public-auth-path';

type RetryableRequestConfig = InternalAxiosRequestConfig & {
  _retry?: boolean;
};

interface RefreshResponse {
  accessToken: string;
  refreshToken: string;
}

export function createAuthResponseInterceptor(
  client: AxiosInstance,
  baseURL: string,
  storage: TokenStorageAdapter,
): ResponseInterceptor {
  let inFlightRefresh: Promise<AuthTokens> | null = null;

  const refreshTokens = async (): Promise<AuthTokens> => {
    const existing = await storage.getTokens();
    if (!existing?.refreshToken) {
      throw new Error('Missing refresh token');
    }

    const { data } = await axios.post<RefreshResponse>(
      `${baseURL}${AUTH_ENDPOINTS.REFRESH}`,
      { refreshToken: existing.refreshToken },
      { headers: { Accept: 'application/json', 'Content-Type': 'application/json' }, timeout: 15_000 },
    );

    const nextTokens: AuthTokens = {
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
    };
    await storage.setTokens(nextTokens);
    return nextTokens;
  };

  const singleFlightRefresh = (): Promise<AuthTokens> => {
    if (!inFlightRefresh) {
      inFlightRefresh = refreshTokens().finally(() => {
        inFlightRefresh = null;
      });
    }
    return inFlightRefresh;
  };

  return {
    onRejected: async (error: AxiosError) => {
      const config = error.config as RetryableRequestConfig | undefined;
      if (error.response?.status !== 401 || !config || isPublicAuthPath(config.url)) {
        return Promise.reject(error);
      }

      if (config._retry) {
        await storage.clearTokens();
        await storage.onSessionExpired?.();
        return Promise.reject(error);
      }

      config._retry = true;
      try {
        const nextTokens = await singleFlightRefresh();
        config.headers.set('Authorization', `Bearer ${nextTokens.accessToken}`);
        return client.request(config);
      } catch (refreshError) {
        await storage.clearTokens();
        await storage.onSessionExpired?.();
        return Promise.reject(refreshError);
      }
    },
  };
}
