import {
  createHttpAuthServices,
  createMockServices,
  type HomeKeepServices,
} from '@homekeep/shared';

import { mmkvSessionStorage, mobileTokenStorage, nativeFileStore } from '../storage';
import { apiClient } from './apiClient';
import { passwordHasher } from './passwordHasher';
import { queryClient } from './queryClient';

const mockServices = createMockServices(mmkvSessionStorage, passwordHasher, nativeFileStore);

export const services: HomeKeepServices = {
  ...mockServices,
  auth: createHttpAuthServices({
    client: apiClient,
    tokenStorage: mobileTokenStorage,
    queryClient,
  }),
};
