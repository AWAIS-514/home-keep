import React from 'react';

import type { User } from '@homekeep/shared';
import { AppButton, AppCard, AppText, usePalette } from '@homekeep/ui';

import { useSettingsWebChrome } from './components/web-chrome';
import { useSecuritySettings } from './hooks/use-security-settings';

export function SecuritySettings({ user }: { user: User }): React.JSX.Element {
  const { FormError, StateMessage, TextField, createLayoutStyles } = useSettingsWebChrome();
  const layout = createLayoutStyles(usePalette());
  const vm = useSecuritySettings(user);

  if (vm.isDemo) {
    return (
      <StateMessage
        title="The demo account has no password to change"
        message="Create your own account to use password settings."
      />
    );
  }

  return (
    <AppCard style={layout.formCard}>
      <AppText variant="titleSm">Change password</AppText>
      <TextField
        label="Current password"
        type="password"
        required
        autoComplete="current-password"
        value={vm.current}
        onChange={vm.setCurrent}
      />
      <TextField
        label="New password"
        type="password"
        required
        hint="At least 8 characters"
        autoComplete="new-password"
        value={vm.next}
        onChange={vm.setNext}
      />
      <TextField
        label="Confirm new password"
        type="password"
        required
        autoComplete="new-password"
        value={vm.confirm}
        onChange={vm.setConfirm}
      />
      <FormError message={vm.errorMsg} />
      <AppButton
        label="Change Password"
        loading={vm.isPending}
        style={layout.startBtn}
        onPress={vm.handleSave}
      />
    </AppCard>
  );
}
