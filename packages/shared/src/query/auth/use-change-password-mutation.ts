import { useMutation } from '@tanstack/react-query';
import type { AxiosInstance } from 'axios';

import { changePasswordApi, type ChangePasswordInput } from '../../api/http';

export function useChangePasswordMutation(client: AxiosInstance) {
  return useMutation<void, Error, ChangePasswordInput>({
    mutationFn: (input) => changePasswordApi(client, input),
  });
}
