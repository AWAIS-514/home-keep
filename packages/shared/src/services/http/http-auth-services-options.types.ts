import type { QueryClient } from '@tanstack/react-query';
import type { AxiosInstance } from 'axios';

import type { TokenStorageAdapter } from '../../api/http';

export interface HttpAuthServicesOptions {
  client: AxiosInstance;
  tokenStorage: TokenStorageAdapter;
  queryClient: QueryClient;
  onSessionCleared?: () => Promise<void> | void;
}
