import { useState } from 'react';

import { type HomeKeepServices, useAuthStore } from '@homekeep/shared';

import type { ServiceRun } from '../../service-run.types';
import type { UseVerifyEmailOptions } from '../types/use-verify-email.types';

export function useVerifyEmail(
  services: HomeKeepServices,
  run: ServiceRun,
  options: UseVerifyEmailOptions = {},
) {
  const sessionEmail = useAuthStore((s) => s.user?.email);
  const [email, setEmail] = useState(options.initialEmail ?? sessionEmail ?? '');
  const [code, setCode] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const effectiveEmail = sessionEmail ?? email.trim();

  const handleVerify = async () => {
    setSuccessMsg('');
    const ok = await run(async () => {
      await services.auth.verifyEmail(code, sessionEmail ? undefined : effectiveEmail);
    });
    if (ok) {
      await options.onVerified?.();
    }
  };

  const handleResend = async () => {
    setSuccessMsg('');
    await run(async () => {
      const msg = await services.auth.resendVerification(
        sessionEmail ? undefined : effectiveEmail,
      );
      setSuccessMsg(msg);
    });
  };

  const handleSignOut = async () => {
    const ok = await run(() => services.auth.signOut());
    if (ok) {
      await options.onSignedOut?.();
    }
  };

  return {
    isSignedIn: Boolean(sessionEmail),
    email,
    setEmail,
    effectiveEmail,
    code,
    setCode,
    successMsg,
    handleVerify,
    handleResend,
    handleSignOut,
  };
}
