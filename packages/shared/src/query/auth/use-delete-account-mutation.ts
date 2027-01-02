import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { AxiosInstance } from 'axios';

import { deleteAccountApi, type TokenStorageAdapter } from '../../api/http';
import { useAuthStore, useHomeKeepDataStore } from '../../state';

export function useDeleteAccountMutation(client: AxiosInstance, tokenStorage: TokenStorageAdapter) {
  const queryClient = useQueryClient();

  return useMutation<string, Error, string>({
    mutationFn: (password) => deleteAccountApi(client, password),
    onSuccess: async () => {
      await tokenStorage.clearTokens();
      queryClient.clear();
      useHomeKeepDataStore.getState().clearWorkspaceSnapshot();
      useAuthStore.getState().clearSession();
    },
  });
}
