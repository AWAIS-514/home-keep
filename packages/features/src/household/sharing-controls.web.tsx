import React from 'react';
import { View } from 'react-native';

import type { OwnedRecord, SharableKind } from '@homekeep/shared';
import { AppButton, AppText, usePalette } from '@homekeep/ui';

import { useHouseholdWebChrome } from './components/web-chrome';
import { useSharingControls } from './hooks/use-sharing-controls';

/** Who added a record and who can see it. Whoever added it can change the second. */
export function SharingControls({
  kind,
  record,
  name,
}: {
  kind: SharableKind;
  record: OwnedRecord & { id: string };
  name: string;
}): React.JSX.Element | null {
  const { FormError, createLayoutStyles } = useHouseholdWebChrome();
  const layout = createLayoutStyles(usePalette());
  const vm = useSharingControls(kind, record);
  if (!vm.hasOthers && !vm.isPrivate) return null;

  return (
    <View style={layout.compactGap}>
      <AppText variant="caption" tone="muted">
        Added by {vm.getCreatorName(record)} •{' '}
        {vm.isPrivate ? 'Only you can see it' : 'Shared with the household'}
      </AppText>
      <FormError message={vm.errorMsg} />
      {vm.isCreator(record) ? (
        <AppButton
          size="sm"
          label={vm.isPrivate ? 'Share With Household' : 'Make Private'}
          accessibilityLabel={`${vm.isPrivate ? 'Share with household' : 'Make private'}: ${name}`}
          variant="secondary"
          loading={vm.isPending}
          style={layout.startBtn}
          onPress={vm.handleToggle}
        />
      ) : null}
    </View>
  );
}
