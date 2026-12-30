import { useMutation } from '@tanstack/react-query';
import type { AxiosInstance } from 'axios';

import { registerApi, type RegisterResult } from '../../api/http';
import type { RegisterInput } from '../../api/schemas';

export function useRegisterMutation(client: AxiosInstance) {
  return useMutation<RegisterResult, Error, RegisterInput>({
    mutationFn: (input) => registerApi(client, input),
  });
}
