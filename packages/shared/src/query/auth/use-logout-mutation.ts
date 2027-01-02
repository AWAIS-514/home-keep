import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { AxiosInstance } from 'axios';

import { logoutApi, type TokenStorageAdapter } from '../../api/http';
import { useAuthStore, useHomeKeepDataStore } from '../../state';

export function useLogoutMutation(client: AxiosInstance, tokenStorage: TokenStorageAdapter) {
  const queryClient = useQueryClient();

  return useMutation<void, Error, void>({
    mutationFn: async () => {
      try {
        await logoutApi(client);
      } finally {
        await tokenStorage.clearTokens();
        queryClient.clear();
        useHomeKeepDataStore.getState().clearWorkspaceSnapshot();
        useAuthStore.getState().clearSession();
      }
    },
  });
}
