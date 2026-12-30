import { useVerifyEmail, type UseVerifyEmailOptions } from '@homekeep/features/auth';

import { services, useServiceAction } from '../../core/services';

export function useVerifyEmailFlow(options: UseVerifyEmailOptions) {
  const { run, errorMsg, isPending } = useServiceAction();
  const vm = useVerifyEmail(services, run, options);

  return {
    ...vm,
    errorMsg,
    isPending,
  };
}
