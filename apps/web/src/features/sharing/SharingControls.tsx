import React from 'react';
import { View } from 'react-native';

import type { OwnedRecord, SharableKind } from '@homekeep/shared';
import { AppButton, AppText, usePalette } from '@homekeep/ui';

import { FormError } from '../../components';
import { showToast } from '../../core/feedback';
import { services, useServiceAction } from '../../core/services';
import { createWebLayoutStyles } from '../../styles/layout.styles';
import { useHouseholdAccess } from './useHouseholdAccess';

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
  const layout = createWebLayoutStyles(usePalette());
  const { hasOthers, isCreator, getCreatorName } = useHouseholdAccess();
  const { run, errorMsg, isPending } = useServiceAction();
  const isPrivate = Boolean(record.isPrivate);
  if (!hasOthers && !isPrivate) return null;

  const handleToggle = async () => {
    const saved = await run(() => services.sharing.setPrivate(kind, record.id, !isPrivate));
    if (saved) showToast(isPrivate ? 'Shared with your household.' : 'Only you can see it now.');
  };

  return (
    <View style={layout.compactGap}>
      <AppText variant="caption" tone="muted">
        Added by {getCreatorName(record)} •{' '}
        {isPrivate ? 'Only you can see it' : 'Shared with the household'}
      </AppText>
      <FormError message={errorMsg} />
      {isCreator(record) ? (
        <AppButton
          size="sm"
          label={isPrivate ? 'Share With Household' : 'Make Private'}
          accessibilityLabel={`${isPrivate ? 'Share with household' : 'Make private'}: ${name}`}
          variant="secondary"
          loading={isPending}
          style={layout.startBtn}
          onPress={handleToggle}
        />
      ) : null}
    </View>
  );
}
