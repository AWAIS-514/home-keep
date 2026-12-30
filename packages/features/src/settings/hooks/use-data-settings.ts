import { useState } from 'react';

import { isDemoUser, type User } from '@homekeep/shared';

import { useSettingsWebChrome } from '../components/web-chrome';

const CONFIRM_WORD = 'DELETE';

export function useDataSettings(user: User) {
  const { downloadJson, services, showToast, useNavigation, useServiceAction } =
    useSettingsWebChrome();
  const { navigate } = useNavigation();
  const { run, errorMsg, setErrorMsg, isPending } = useServiceAction();
  const [isDeleting, setIsDeleting] = useState(false);
  const [typed, setTyped] = useState('');
  const [password, setPassword] = useState('');
  const isDemo = isDemoUser(user.id);

  const handleExport = () =>
    run(async () => {
      const data = await services.auth.exportData();
      downloadJson(`homekeep-data-${data.exportedAt.slice(0, 10)}.json`, data);
      showToast('Your data was downloaded.');
    });

  const handleDelete = async () => {
    if (typed.trim() !== CONFIRM_WORD) return setErrorMsg(`Type ${CONFIRM_WORD} to confirm.`);
    if (!isDemo && !password) return setErrorMsg('Password confirmation is required.');
    const deleted = await run(() => services.auth.deleteAccount(isDemo ? undefined : password));
    if (!deleted) return;
    navigate('/', { replace: true });
    showToast(isDemo ? 'Demo data was reset.' : 'Your account was deleted.');
  };

  const closeDialog = () => {
    setIsDeleting(false);
    setTyped('');
    setPassword('');
    setErrorMsg('');
  };

  return {
    confirmWord: CONFIRM_WORD,
    isDemo,
    isDeleting,
    setIsDeleting,
    typed,
    setTyped,
    password,
    setPassword,
    errorMsg,
    isPending,
    handleExport,
    handleDelete,
    closeDialog,
  };
}
