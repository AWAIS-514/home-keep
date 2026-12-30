import React from 'react';
import { View } from 'react-native';

import type { User } from '@homekeep/shared';
import { AppButton, AppCard, AppText, usePalette } from '@homekeep/ui';

import { useSettingsWebChrome } from './components/web-chrome';
import { useDataSettings } from './hooks/use-data-settings';

export function DataSettings({ user }: { user: User }): React.JSX.Element {
  const { Dialog, FormError, TextField, createLayoutStyles } = useSettingsWebChrome();
  const layout = createLayoutStyles(usePalette());
  const vm = useDataSettings(user);

  return (
    <View style={layout.section}>
      <AppCard style={layout.formCard}>
        <AppText variant="titleSm">Download my data</AppText>
        <AppText variant="body" tone="muted">
          A JSON file with your profile and, for each of your households, the purchases, appliances,
          repairs and other records you can see. Uploaded files are listed in it; download those
          from Documents.
        </AppText>
        <AppButton
          label="Download My Data"
          variant="secondary"
          loading={vm.isPending && !vm.isDeleting}
          style={layout.startBtn}
          onPress={vm.handleExport}
        />
        {!vm.isDeleting ? <FormError message={vm.errorMsg} /> : null}
      </AppCard>
      <AppCard style={layout.formCard}>
        <AppText variant="titleSm">{vm.isDemo ? 'Reset demo data' : 'Delete my account'}</AppText>
        <AppText variant="body" tone="muted">
          {vm.isDemo
            ? 'Puts the demo household and its people back as they were, and signs you out.'
            : 'Removes your account, your private records and every household only you use. What you shared in other households stays there. This cannot be undone.'}
        </AppText>
        <AppButton
          label={vm.isDemo ? 'Reset Demo Data…' : 'Delete My Account…'}
          variant="secondary"
          style={layout.startBtn}
          onPress={() => vm.setIsDeleting(true)}
        />
      </AppCard>

      {vm.isDeleting ? (
        <Dialog
          title={vm.isDemo ? 'Reset demo data?' : 'Delete your account?'}
          onClose={vm.closeDialog}
        >
          <AppText variant="body">
            {vm.isDemo
              ? 'All changes to the demo household will be lost, whichever demo person made them.'
              : `Everything saved for ${user.email} will be removed for good. Download your data first if you may need it.`}
          </AppText>
          <TextField
            label={`Type ${vm.confirmWord} to confirm`}
            required
            value={vm.typed}
            onChange={vm.setTyped}
          />
          {!vm.isDemo ? (
            <TextField
              label="Confirm with password"
              type="password"
              required
              autoComplete="current-password"
              value={vm.password}
              onChange={vm.setPassword}
            />
          ) : null}
          <FormError message={vm.errorMsg} />
          <View style={layout.linkRow}>
            <AppButton
              label={vm.isDemo ? 'Reset Now' : 'Delete for Good'}
              loading={vm.isPending}
              onPress={vm.handleDelete}
            />
            <AppButton label="Cancel" variant="secondary" onPress={vm.closeDialog} />
          </View>
        </Dialog>
      ) : null}
    </View>
  );
}
