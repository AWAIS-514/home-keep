import { mockUser } from '@homekeep/shared';
import { useAuthForm } from '@homekeep/features/auth';

import { services, useServiceAction } from '../../core/services';
import { saveAuthTokens } from '../../core/storage';

export function useAuthFlow(onAuthenticated: () => void) {
  const { run, errorMsg: serviceError, setErrorMsg: setServiceError, isPending } =
    useServiceAction();

  const form = useAuthForm(services, run, {
    initialEmail: mockUser.email,
    initialPassword: 'password123',
    onSessionOpened: async () => {
      await saveAuthTokens({
        accessToken: 'hk-access-token',
        refreshToken: 'hk-refresh-token',
      }).catch(() => undefined);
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
