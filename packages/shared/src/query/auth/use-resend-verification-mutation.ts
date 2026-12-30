import { useMutation } from '@tanstack/react-query';
import type { AxiosInstance } from 'axios';

import { resendVerificationApi } from '../../api/http';

export function useResendVerificationMutation(client: AxiosInstance) {
  return useMutation<string, Error, string>({
    mutationFn: (email) => resendVerificationApi(client, email),
  });
}
