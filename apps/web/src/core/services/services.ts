import {
  clearHttpWorkspace,
  createHttpAppliancesServices,
  createHttpAuthServices,
  createHttpDecoderServices,
  createHttpDocumentsServices,
  createHttpHouseholdServices,
  createHttpIssuesServices,
  createHttpMaintenanceServices,
  createHttpNotificationsServices,
  createHttpPurchasesServices,
  createHttpRemindersServices,
  createHttpRepairsServices,
  createHttpSharingServices,
  createMockServices,
  hydrateHttpWorkspace,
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
        onSessionReady: async (user) => {
          await hydrateHttpWorkspace({
            client: apiClient,
            queryClient,
            userId: user.id,
          });
        },
        onSessionCleared: clearHttpWorkspace,
      }),
      appliances: createHttpAppliancesServices({
        client: apiClient,
        queryClient,
      }),
      purchases: createHttpPurchasesServices({
        client: apiClient,
        queryClient,
      }),
      documents: createHttpDocumentsServices({
        client: apiClient,
        queryClient,
      }),
      reminders: createHttpRemindersServices({
        client: apiClient,
        queryClient,
      }),
      notifications: createHttpNotificationsServices({
        client: apiClient,
        queryClient,
      }),
      issues: createHttpIssuesServices({
        client: apiClient,
        queryClient,
      }),
      repairs: createHttpRepairsServices({
        client: apiClient,
        queryClient,
      }),
      maintenance: createHttpMaintenanceServices({
        client: apiClient,
        queryClient,
      }),
      household: createHttpHouseholdServices({
        client: apiClient,
        queryClient,
      }),
      sharing: createHttpSharingServices({
        client: apiClient,
        queryClient,
      }),
      decoder: createHttpDecoderServices({
        client: apiClient,
        queryClient,
      }),
    };
