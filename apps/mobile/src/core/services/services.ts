import { createMockServices, type HomeKeepServices } from '@homekeep/shared';

import { mmkvSessionStorage, nativeFileStore } from '../storage';
import { passwordHasher } from './passwordHasher';

export const services: HomeKeepServices = createMockServices(
  mmkvSessionStorage,
  passwordHasher,
  nativeFileStore,
);
