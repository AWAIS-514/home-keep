import { useState } from 'react';

import { type AuthMode, mockUser, useAuthStore } from '@homekeep/shared';

import { saveAuthTokens } from '../../core/storage';

export function useAuthFlow(onAuthenticated: () => void) {
  const { signIn, signUp, requestPasswordReset, resetPassword } = useAuthStore();

  const [mode, setMode] = useState<AuthMode>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState(mockUser.email);
  const [password, setPassword] = useState('password123');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setErrorMsg('');
    setSuccessMsg('');
  };

  const persistDemoTokens = async () => {
    await saveAuthTokens({
      accessToken: 'hk-access-token',
      refreshToken: 'hk-refresh-token',
    }).catch(() => undefined);
  };

  const handleSubmit = async () => {
    setErrorMsg('');
    setSuccessMsg('');

    if (mode === 'signin') {
      const res = signIn(email, password);
      if (!res.ok) {
        setErrorMsg(res.message ?? 'Sign in failed');
        return;
      }
      await persistDemoTokens();
      onAuthenticated();
      return;
    }

    if (mode === 'signup') {
      if (password !== confirmPassword) {
        setErrorMsg('Passwords do not match');
        return;
      }
      const res = signUp(name, email, password);
      if (!res.ok) {
        setErrorMsg(res.message ?? 'Sign up failed');
        return;
      }
      await persistDemoTokens();
      onAuthenticated();
      return;
    }

    if (mode === 'forgot') {
      const res = requestPasswordReset(email);
      if (!res.ok) {
        setErrorMsg(res.message ?? 'Could not send reset code');
        return;
      }
      setMode('reset');
      setSuccessMsg(res.message ?? 'Reset code sent');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match');
      return;
    }
    const res = resetPassword(email, resetCode, password);
    if (!res.ok) {
      setErrorMsg(res.message ?? 'Could not reset password');
      return;
    }
    setMode('signin');
    setPassword('');
    setConfirmPassword('');
    setResetCode('');
    setSuccessMsg(res.message ?? 'Password updated');
  };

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
    successMsg,
    handleSubmit,
  };
}
