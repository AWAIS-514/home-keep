import { useMutation } from '@tanstack/react-query';
import type { AxiosInstance } from 'axios';

import { forgotPasswordApi } from '../../api/http';
import type { ForgotPasswordInput } from '../../api/schemas';

export function useForgotPasswordMutation(client: AxiosInstance) {
  return useMutation<string, Error, ForgotPasswordInput>({
    mutationFn: (input) => forgotPasswordApi(client, input),
  });
}
