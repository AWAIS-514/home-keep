import React, { useState } from 'react';

import { useHomeKeepDataStore } from '@homekeep/shared';
import { AppButton, AppCard, AppText, usePalette } from '@homekeep/ui';

import { ConfirmDialog } from '../../components';
import { showToast } from '../../core/feedback';
import { services, useServiceAction } from '../../core/services';
import { createWebLayoutStyles } from '../../styles/layout.styles';
import { useHouseholdAccess } from '../sharing';

/** Members leave; an owner hands over first, or deletes a household nobody else is in. */
export function LeaveCard(): React.JSX.Element | null {
  const layout = createWebLayoutStyles(usePalette());
  const { householdName, households } = useHomeKeepDataStore();
  const { isOwner, hasOthers } = useHouseholdAccess();
  const { run, errorMsg, setErrorMsg, isPending } = useServiceAction();
  const [isConfirming, setIsConfirming] = useState(false);

  // Deleting the only household would just create an empty one again.
  if (isOwner && !hasOthers && households.length < 2) return null;
  if (isOwner && hasOthers) {
    return (
      <AppCard style={layout.formCard}>
        <AppText variant="titleSm">Leave this household</AppText>
        <AppText variant="body" tone="muted">
          You are its owner. Give another member the owner role first, and then you can leave.
        </AppText>
      </AppCard>
    );
  }

  const title = isOwner ? 'Delete this household' : 'Leave this household';
  const handleConfirm = async () => {
    const done = await run(() =>
      isOwner ? services.household.delete() : services.household.leave(),
    );
    if (!done) return;
    setIsConfirming(false);
    showToast(isOwner ? `${householdName} was deleted.` : `You left ${householdName}.`);
  };

  return (
    <AppCard style={layout.formCard}>
      <AppText variant="titleSm">{title}</AppText>
      <AppText variant="body" tone="muted">
        {isOwner
          ? 'Every record and file in it is deleted too.'
          : 'Your private records move to a household of your own. What you shared stays here.'}
      </AppText>
      <AppButton
        label={isOwner ? 'Delete Household…' : 'Leave Household…'}
        variant="secondary"
        style={layout.startBtn}
        onPress={() => setIsConfirming(true)}
      />
      {isConfirming ? (
        <ConfirmDialog
          title={isOwner ? `Delete ${householdName}?` : `Leave ${householdName}?`}
          message={
            isOwner
              ? 'Its appliances, purchases, repairs and files are removed for good.'
              : 'You will need a new invitation to come back.'
          }
          confirmLabel={isOwner ? 'Delete for Good' : 'Leave Now'}
          isPending={isPending}
          errorMsg={errorMsg}
          onConfirm={handleConfirm}
          onClose={() => {
            setErrorMsg('');
            setIsConfirming(false);
          }}
        />
      ) : null}
    </AppCard>
  );
}
