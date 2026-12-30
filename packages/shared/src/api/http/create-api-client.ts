import axios from 'axios';

import type { ApiClientOptions } from './types';

export function createApiClient(config: ApiClientOptions) {
  const client = axios.create({
    baseURL: config.baseURL,
    timeout: config.timeout ?? 15_000,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
  });

  for (const interceptor of config.requestInterceptors ?? []) {
    client.interceptors.request.use(interceptor);
  }

  for (const interceptor of config.responseInterceptors ?? []) {
    client.interceptors.response.use(interceptor.onFulfilled, interceptor.onRejected);
  }

  return client;
}
