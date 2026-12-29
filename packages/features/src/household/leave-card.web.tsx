import React from 'react';

import { AppButton, AppCard, AppText, usePalette } from '@homekeep/ui';

import { useHouseholdWebChrome } from './components/web-chrome';
import { useLeaveCard } from './hooks/use-leave-card';

/** Members leave; an owner hands over first, or deletes a household nobody else is in. */
export function LeaveCard(): React.JSX.Element | null {
  const { ConfirmDialog, createLayoutStyles } = useHouseholdWebChrome();
  const layout = createLayoutStyles(usePalette());
  const vm = useLeaveCard();

  // Deleting the only household would just create an empty one again.
  if (vm.isOwner && !vm.hasOthers && vm.households.length < 2) return null;
  if (vm.isOwner && vm.hasOthers) {
    return (
      <AppCard style={layout.formCard}>
        <AppText variant="titleSm">Leave this household</AppText>
        <AppText variant="body" tone="muted">
          You are its owner. Give another member the owner role first, and then you can leave.
        </AppText>
      </AppCard>
    );
  }

  const title = vm.isOwner ? 'Delete this household' : 'Leave this household';

  return (
    <AppCard style={layout.formCard}>
      <AppText variant="titleSm">{title}</AppText>
      <AppText variant="body" tone="muted">
        {vm.isOwner
          ? 'Every record and file in it is deleted too.'
          : 'Your private records move to a household of your own. What you shared stays here.'}
      </AppText>
      <AppButton
        label={vm.isOwner ? 'Delete Household…' : 'Leave Household…'}
        variant="secondary"
        style={layout.startBtn}
        onPress={() => vm.setIsConfirming(true)}
      />
      {vm.isConfirming ? (
        <ConfirmDialog
          title={vm.isOwner ? `Delete ${vm.householdName}?` : `Leave ${vm.householdName}?`}
          message={
            vm.isOwner
              ? 'Its appliances, purchases, repairs and files are removed for good.'
              : 'You will need a new invitation to come back.'
          }
          confirmLabel={vm.isOwner ? 'Delete for Good' : 'Leave Now'}
          isPending={vm.isPending}
          errorMsg={vm.errorMsg}
          onConfirm={vm.handleConfirm}
          onClose={() => {
            vm.setErrorMsg('');
            vm.setIsConfirming(false);
          }}
        />
      ) : null}
    </AppCard>
  );
}
