import type { QueryClient } from '@tanstack/react-query';
import type { AxiosInstance } from 'axios';

export interface HttpDomainServicesOptions {
  client: AxiosInstance;
  queryClient: QueryClient;
}
