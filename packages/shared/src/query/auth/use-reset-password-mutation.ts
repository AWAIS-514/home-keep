import { useMutation } from '@tanstack/react-query';
import type { AxiosInstance } from 'axios';

import { resetPasswordApi } from '../../api/http';
import type { ResetPasswordInput } from '../../api/schemas';

export function useResetPasswordMutation(client: AxiosInstance) {
  return useMutation<string, Error, ResetPasswordInput>({
    mutationFn: (input) => resetPasswordApi(client, input),
  });
}
