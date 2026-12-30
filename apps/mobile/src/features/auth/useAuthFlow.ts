import { useAuthForm } from '@homekeep/features/auth';

import { services, useServiceAction } from '../../core/services';

export function useAuthFlow(onAuthenticated: () => void) {
  const { run, errorMsg: serviceError, setErrorMsg: setServiceError, isPending } =
    useServiceAction();

  const form = useAuthForm(services, run, {
    onSessionOpened: () => {
      onAuthenticated();
    },
  });

  return {
    ...form,
    errorMsg: form.errorMsg || serviceError,
    setErrorMsg: (msg: string) => {
      form.setErrorMsg(msg);
      setServiceError(msg);
    },
    isPending,
  };
}
