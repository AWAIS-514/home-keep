import {
  createHttpAuthServices,
  createMockServices,
  type HomeKeepServices,
} from '@homekeep/shared';

import { browserFileStore, browserStorage, webTokenStorage } from '../storage';
import { apiClient } from './apiClient';
import { passwordHasher } from './passwordHasher';
import { queryClient } from './queryClient';

const isTestMode =
  (import.meta as { env?: Record<string, string | undefined> }).env?.MODE === 'test';

const mockServices = createMockServices(browserStorage, passwordHasher, browserFileStore);

export const services: HomeKeepServices = isTestMode
  ? mockServices
  : {
      ...mockServices,
      auth: createHttpAuthServices({
        client: apiClient,
        tokenStorage: webTokenStorage,
        queryClient,
      }),
    };
