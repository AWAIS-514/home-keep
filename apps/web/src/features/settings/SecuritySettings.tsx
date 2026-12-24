import React, { useState } from 'react';

import { isDemoUser, type User } from '@homekeep/shared';
import { AppButton, AppCard, AppText, usePalette } from '@homekeep/ui';

import { FormError, StateMessage, TextField } from '../../components';
import { showToast } from '../../core/feedback';
import { services, useServiceAction } from '../../core/services';
import { createWebLayoutStyles } from '../../styles/layout.styles';

export function SecuritySettings({ user }: { user: User }): React.JSX.Element {
  const layout = createWebLayoutStyles(usePalette());
  const { run, errorMsg, setErrorMsg, isPending } = useServiceAction();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');

  if (isDemoUser(user.id)) {
    return (
      <StateMessage
        title="The demo account has no password to change"
        message="Create your own account to use password settings."
      />
    );
  }

  const handleSave = async () => {
    if (next !== confirm) return setErrorMsg('New passwords do not match.');
    const saved = await run(() => services.auth.changePassword(current, next));
    if (!saved) return;
    setCurrent('');
    setNext('');
    setConfirm('');
    showToast('Password changed.');
  };

  return (
    <AppCard style={layout.formCard}>
      <AppText variant="titleSm">Change password</AppText>
      <TextField
        label="Current password"
        type="password"
        required
        autoComplete="current-password"
        value={current}
        onChange={setCurrent}
      />
      <TextField
        label="New password"
        type="password"
        required
        hint="At least 8 characters"
        autoComplete="new-password"
        value={next}
        onChange={setNext}
      />
      <TextField
        label="Confirm new password"
        type="password"
        required
        autoComplete="new-password"
        value={confirm}
        onChange={setConfirm}
      />
      <FormError message={errorMsg} />
      <AppButton
        label="Change Password"
        loading={isPending}
        style={layout.startBtn}
        onPress={handleSave}
      />
    </AppCard>
  );
}
