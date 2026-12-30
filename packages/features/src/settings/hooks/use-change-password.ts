import { useState } from 'react';

import type { HomeKeepServices } from '@homekeep/shared';

import type { ServiceRun } from '../../service-run.types';

export function useChangePassword(
  services: HomeKeepServices,
  run: ServiceRun,
  onSuccess?: () => void,
) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [validationError, setValidationError] = useState('');

  const handleSubmit = async () => {
    setValidationError('');
    if (!currentPassword) {
      setValidationError('Current password is required.');
      return;
    }
    if (newPassword.length < 8) {
      setValidationError('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setValidationError('New passwords do not match.');
      return;
    }

    const ok = await run(() => services.auth.changePassword(currentPassword, newPassword));
    if (!ok) return;
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    onSuccess?.();
  };

  return {
    currentPassword,
    setCurrentPassword,
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    validationError,
    setValidationError,
    handleSubmit,
  };
}
