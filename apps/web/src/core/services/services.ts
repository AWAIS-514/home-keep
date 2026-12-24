import { createMockServices, type HomeKeepServices } from '@homekeep/shared';

import { browserFileStore, browserStorage } from '../storage';
import { passwordHasher } from './passwordHasher';

// Swap this one line for the real API client when the backend is ready.
export const services: HomeKeepServices = createMockServices(
  browserStorage,
  passwordHasher,
  browserFileStore,
);
