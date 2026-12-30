import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { AxiosInstance } from 'axios';

import {
  type AuthSessionResult,
  type TokenStorageAdapter,
  verifyEmailApi,
} from '../../api/http';
import type { VerifyEmailInput } from '../../api/schemas';
import { useAuthStore } from '../../state';
import { authKeys } from '../query-keys';

export function useVerifyEmailMutation(client: AxiosInstance, tokenStorage: TokenStorageAdapter) {
  const queryClient = useQueryClient();

  return useMutation<AuthSessionResult, Error, VerifyEmailInput>({
    mutationFn: (input) => verifyEmailApi(client, input),
    onSuccess: async (result) => {
      await tokenStorage.setTokens(result.tokens);
      queryClient.setQueryData(authKeys.me(), result.user);
      useAuthStore.getState().setSession(result.user);
    },
  });
}
