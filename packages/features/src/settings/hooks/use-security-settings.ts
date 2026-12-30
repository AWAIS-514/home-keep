import { useState } from 'react';

import { isDemoUser, type User } from '@homekeep/shared';

import { useSettingsWebChrome } from '../components/web-chrome';

export function useSecuritySettings(user: User) {
  const { services, showToast, useServiceAction } = useSettingsWebChrome();
  const { run, errorMsg, setErrorMsg, isPending } = useServiceAction();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');

  const handleSave = async () => {
    if (next !== confirm) return setErrorMsg('New passwords do not match.');
    const saved = await run(() => services.auth.changePassword(current, next));
    if (!saved) return;
    setCurrent('');
    setNext('');
    setConfirm('');
    showToast('Password changed.');
  };

  return {
    isDemo: isDemoUser(user.id),
    current,
    setCurrent,
    next,
    setNext,
    confirm,
    setConfirm,
    errorMsg,
    isPending,
    handleSave,
  };
}
