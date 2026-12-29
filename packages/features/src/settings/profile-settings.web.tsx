import React, { useState } from 'react';
import { View } from 'react-native';

import type { User } from '@homekeep/shared';
import { AppButton, AppCard, AppText, usePalette } from '@homekeep/ui';

import { RegionFields } from './region-fields.web';
import type { RegionValues } from './types/region.types';
import { useSettingsWebChrome } from './components/web-chrome';

export function ProfileSettings({ user }: { user: User }): React.JSX.Element {
  const { FormError, TextField, createLayoutStyles, services, showToast, useServiceAction } =
    useSettingsWebChrome();
  const layout = createLayoutStyles(usePalette());
  const { run, errorMsg, isPending } = useServiceAction();
  const [name, setName] = useState(user.name);
  const [region, setRegion] = useState<RegionValues>({
    country: user.country,
    timeZone: user.timeZone,
    preferredCurrency: user.preferredCurrency,
    language: user.language,
  });

  const handleSave = async () => {
    const saved = await run(() => services.auth.updateProfile({ name, ...region }));
    if (saved) showToast('Profile saved.');
  };

  return (
    <AppCard style={layout.formCard}>
      <AppText variant="titleSm">Profile and region</AppText>
      <AppText variant="body" tone="muted">
        Signed in as {user.email}
      </AppText>
      <TextField label="Name" required autoComplete="name" value={name} onChange={setName} />
      <RegionFields
        values={region}
        onChange={(patch) => setRegion((current) => ({ ...current, ...patch }))}
      />
      <FormError message={errorMsg} />
      <View style={layout.linkRow}>
        <AppButton label="Save Profile" loading={isPending} onPress={handleSave} />
        <AppButton
          label="Sign Out"
          variant="secondary"
          onPress={() => run(() => services.auth.signOut())}
        />
      </View>
    </AppCard>
  );
}
