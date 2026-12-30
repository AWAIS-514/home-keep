import type { AuthMode } from '@homekeep/shared';
import { useAuthForm } from '@homekeep/features';

import { services, useServiceAction } from '../../core/services';

export function useAuthView(initialMode?: AuthMode) {
  const { run, errorMsg: serviceError, setErrorMsg: setServiceError, isPending } =
    useServiceAction();

  const form = useAuthForm(services, run, { initialMode });

  return {
    ...form,
    switchMode: (nextMode: AuthMode) => {
      setServiceError('');
      form.switchMode(nextMode);
    },
    errorMsg: form.errorMsg || serviceError,
    setErrorMsg: (msg: string) => {
      form.setErrorMsg(msg);
      setServiceError(msg);
    },
    isPending,
  };
}
