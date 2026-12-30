import { Platform } from 'react-native';

import {
  createApiClient,
  createAuthRequestInterceptor,
  createAuthResponseInterceptor,
} from '@homekeep/shared';

import { mobileTokenStorage } from '../storage';

const API_BASE_URL =
  Platform.OS === 'android' ? 'http://192.168.0.153:4000' : 'http://localhost:4000';

export const apiClient = createApiClient({
  baseURL: API_BASE_URL,
  requestInterceptors: [createAuthRequestInterceptor(mobileTokenStorage)],
});

const responseInterceptor = createAuthResponseInterceptor(
  apiClient,
  API_BASE_URL,
  mobileTokenStorage,
);
apiClient.interceptors.response.use(
  responseInterceptor.onFulfilled,
  responseInterceptor.onRejected,
);
