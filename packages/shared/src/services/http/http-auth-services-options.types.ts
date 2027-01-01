import type { QueryClient } from '@tanstack/react-query';
import type { AxiosInstance } from 'axios';

import type { User } from '../../api/schemas';
import type { TokenStorageAdapter } from '../../api/http';

export interface HttpAuthServicesOptions {
  client: AxiosInstance;
  tokenStorage: TokenStorageAdapter;
  queryClient: QueryClient;
  onSessionReady?: (user: User) => Promise<void> | void;
  onSessionCleared?: () => Promise<void> | void;
}
