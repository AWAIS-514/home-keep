import { useState } from 'react';

import type {
  AuthActionResult,
  AuthMode,
  HomeKeepServices,
  HouseholdRole,
} from '@homekeep/shared';

import type { ServiceRun, UseAuthFormOptions } from './use-auth-form.types';

export function useAuthForm(
  services: HomeKeepServices,
  run: ServiceRun,
  options: UseAuthFormOptions = {},
) {
  const [mode, setMode] = useState<AuthMode>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState(options.initialEmail ?? '');
  const [password, setPassword] = useState(options.initialPassword ?? '');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const clearSecrets = () => {
    setPassword('');
    setConfirmPassword('');
    setResetCode('');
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
    setSuccessMsg('');
    let result: AuthActionResult | undefined;
    const ok = await run(async () => {
      result = await action();
    });
    if (!ok || !result) return;
    if (!result.ok) {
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
      await submit(() => services.auth.signUp(name, email, password));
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

  const handleDemoSignIn = (role?: HouseholdRole) =>
    submit(() => services.auth.signInDemo(role));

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
    errorMsg,
    setErrorMsg,
    successMsg,
    handleSubmit,
    handleDemoSignIn,
  };
}
