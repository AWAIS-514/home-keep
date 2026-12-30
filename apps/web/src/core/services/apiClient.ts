import {
  createApiClient,
  createAuthRequestInterceptor,
  createAuthResponseInterceptor,
} from '@homekeep/shared';

import { webTokenStorage } from '../storage';

const API_BASE_URL =
  (import.meta as { env?: Record<string, string | undefined> }).env?.VITE_API_URL ??
  'http://localhost:4000';

export const apiClient = createApiClient({
  baseURL: API_BASE_URL,
  requestInterceptors: [createAuthRequestInterceptor(webTokenStorage)],
});

const responseInterceptor = createAuthResponseInterceptor(
  apiClient,
  API_BASE_URL,
  webTokenStorage,
);
apiClient.interceptors.response.use(
  responseInterceptor.onFulfilled,
  responseInterceptor.onRejected,
);
