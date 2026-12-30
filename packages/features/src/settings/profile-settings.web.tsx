import React from 'react';
import { View } from 'react-native';

import type { User } from '@homekeep/shared';
import { AppButton, AppCard, AppText, usePalette } from '@homekeep/ui';

import { useSettingsWebChrome } from './components/web-chrome';
import { useProfileSettings } from './hooks/use-profile-settings';
import { RegionFields } from './region-fields.web';

export function ProfileSettings({ user }: { user: User }): React.JSX.Element {
  const { FormError, TextField, createLayoutStyles } = useSettingsWebChrome();
  const layout = createLayoutStyles(usePalette());
  const vm = useProfileSettings(user);

  return (
    <AppCard style={layout.formCard}>
      <AppText variant="titleSm">Profile and region</AppText>
      <AppText variant="body" tone="muted">
        Signed in as {user.email}
      </AppText>
      <TextField label="Name" required autoComplete="name" value={vm.name} onChange={vm.setName} />
      <RegionFields
        values={vm.region}
        onChange={(patch) => vm.setRegion((current) => ({ ...current, ...patch }))}
      />
      <FormError message={vm.errorMsg} />
      <View style={layout.linkRow}>
        <AppButton label="Save Profile" loading={vm.isPending} onPress={vm.handleSave} />
        <AppButton label="Sign Out" variant="secondary" onPress={vm.handleSignOut} />
      </View>
    </AppCard>
  );
}
