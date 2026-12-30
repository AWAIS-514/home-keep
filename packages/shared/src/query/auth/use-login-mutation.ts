import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { AxiosInstance } from 'axios';

import { type AuthSessionResult, loginApi, type TokenStorageAdapter } from '../../api/http';
import type { SignInInput } from '../../api/schemas';
import { useAuthStore } from '../../state';
import { authKeys } from '../query-keys';

export function useLoginMutation(client: AxiosInstance, tokenStorage: TokenStorageAdapter) {
  const queryClient = useQueryClient();

  return useMutation<AuthSessionResult, Error, SignInInput>({
    mutationFn: (input) => loginApi(client, input),
    onSuccess: async (result) => {
      await tokenStorage.setTokens(result.tokens);
      queryClient.setQueryData(authKeys.me(), result.user);
      useAuthStore.getState().setSession(result.user);
    },
  });
}
