import { useState } from 'react';

import {
  type AuthActionResult,
  type AuthMode,
  type HomeKeepServices,
  type HouseholdRole,
  useAuthStore,
} from '@homekeep/shared';

import type { ServiceRun, UseAuthFormOptions } from '../types/use-auth-form.types';

export function useAuthForm(
  services: HomeKeepServices,
  run: ServiceRun,
  options: UseAuthFormOptions = {},
) {
  const [mode, setMode] = useState<AuthMode>(options.initialMode ?? 'signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState(options.initialEmail ?? '');
  const [password, setPassword] = useState(options.initialPassword ?? '');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [verifyCode, setVerifyCode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const clearSecrets = () => {
    setPassword('');
    setConfirmPassword('');
    setResetCode('');
    setVerifyCode('');
  };

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    clearSecrets();
    setErrorMsg('');
    setSuccessMsg('');
  };

  const submit = async (
    action: () => Promise<AuthActionResult>,
    onSuccess?: (result: AuthActionResult) => void,
  ) => {
    setErrorMsg('');
    setSuccessMsg('');
    let result: AuthActionResult | undefined;
    const ok = await run(async () => {
      result = await action();
    });
    if (!ok || !result) return;
    if (!result.ok) {
      if (mode === 'signin' && /verify your email/i.test(result.message ?? '')) {
        setMode('verify');
        clearSecrets();
        setErrorMsg(result.message ?? '');
        return;
      }
      setErrorMsg(result.message ?? 'Something went wrong. Please try again.');
      return;
    }
    if (result.user) {
      await options.onSessionOpened?.();
    }
    onSuccess?.(result);
  };

  const handleSubmit = async () => {
    if ((mode === 'signup' || mode === 'reset') && password !== confirmPassword) {
      setErrorMsg('Passwords do not match');
      return;
    }

    if (mode === 'signin') {
      await submit(() => services.auth.signIn(email, password));
    } else if (mode === 'signup') {
      await submit(
        () => services.auth.signUp(name, email, password),
        (result) => {
          if (!result.user) {
            setMode('verify');
            clearSecrets();
            setSuccessMsg(
              result.message ?? 'Check your email for the 6-digit verification code.',
            );
          }
        },
      );
    } else if (mode === 'verify') {
      setErrorMsg('');
      setSuccessMsg('');
      const verified = await run(async () => {
        await services.auth.verifyEmail(verifyCode, email.trim() || undefined);
      });
      if (verified && useAuthStore.getState().user) {
        await options.onSessionOpened?.();
      }
    } else if (mode === 'forgot') {
      await submit(
        () => services.auth.requestPasswordReset(email),
        (result) => {
          setMode('reset');
          setSuccessMsg(result.message ?? '');
        },
      );
    } else {
      await submit(
        () => services.auth.resetPassword(email, resetCode, password),
        (result) => {
          setMode('signin');
          clearSecrets();
          setSuccessMsg(result.message ?? '');
        },
      );
    }
  };

  const handleResendVerification = async () => {
    setErrorMsg('');
    setSuccessMsg('');
    await run(async () => {
      const msg = await services.auth.resendVerification(email.trim() || undefined);
      setSuccessMsg(msg);
    });
  };

  const handleDemoSignIn = (role?: HouseholdRole) =>
    submit(async () =>
      services.auth.signInDemo
        ? services.auth.signInDemo(role)
        : { ok: false, message: 'Sign in with your account.' },
    );

  return {
    mode,
    switchMode,
    name,
    setName,
    email,
    setEmail,
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    resetCode,
    setResetCode,
    verifyCode,
    setVerifyCode,
    errorMsg,
    setErrorMsg,
    successMsg,
    handleSubmit,
    handleResendVerification,
    handleDemoSignIn,
  };
}
