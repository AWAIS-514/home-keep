import React, { useState } from 'react';
import { View } from 'react-native';

import { type Appliance, formatShortDate, useHomeKeepDataStore } from '@homekeep/shared';
import { AppButton, AppCard, AppText, StatusPill, usePalette } from '@homekeep/ui';

import { DateField, DetailList, FormError, TextField } from '../../components';
import { showToast } from '../../core/feedback';
import { services, useServiceAction } from '../../core/services';
import { createWebLayoutStyles } from '../../styles/layout.styles';
import { useHouseholdAccess } from '../sharing';
import { RETURN_STATE_LABELS } from './applianceOptions';

export function ReturnWindowCard({ appliance }: { appliance: Appliance }): React.JSX.Element {
  const layout = createWebLayoutStyles(usePalette());
  const { run, errorMsg, isPending } = useServiceAction();
  const { canEdit } = useHouseholdAccess();
  const purchase = useHomeKeepDataStore((s) =>
    s.purchases.find((p) => !p.archived && p.linkedApplianceIds.includes(appliance.id)),
  );
  // Saving here changes the purchase as well.
  const isEditable = canEdit(appliance) && (!purchase || canEdit(purchase));
  const { returnWindow } = appliance;
  const [isEditing, setIsEditing] = useState(false);
  const [deadlineDate, setDeadlineDate] = useState('');
  const [policyNote, setPolicyNote] = useState('');

  const startEditing = () => {
    setDeadlineDate(returnWindow?.deadlineDate ?? '');
    setPolicyNote(returnWindow?.sellerPolicyNote ?? '');
    setIsEditing(true);
  };

  const handleSave = async () => {
    const saved = await run(() =>
      services.appliances.saveReturnWindow(appliance.id, {
        deadlineDate,
        sellerPolicyNote: policyNote.trim() || undefined,
      }),
    );
    if (!saved) return;
    setIsEditing(false);
    showToast('Return deadline saved.');
  };

  const handleRemove = async () => {
    const removed = await run(() => services.appliances.removeReturnWindow(appliance.id));
    if (removed) showToast('Return deadline removed.');
  };

  return (
    <AppCard style={layout.formCard}>
      <View style={layout.rowBetween}>
        <AppText variant="titleSm">Seller return deadline</AppText>
        {returnWindow ? (
          <StatusPill
            label={RETURN_STATE_LABELS[returnWindow.state]}
            tone={returnWindow.state === 'closing_soon' ? 'copper' : 'neutral'}
          />
        ) : null}
      </View>
      <AppText variant="caption" tone="muted">
        Separate from the warranty. A change here also updates the linked purchase.
      </AppText>
      {isEditing ? (
        <>
          <div className="hk-form">
            <DateField
              label="Last day to return"
              required
              value={deadlineDate}
              onChange={setDeadlineDate}
            />
            <TextField label="Return policy note" value={policyNote} onChange={setPolicyNote} />
          </div>
          <FormError message={errorMsg} />
          <View style={layout.linkRow}>
            <AppButton label="Save Deadline" loading={isPending} onPress={handleSave} />
            <AppButton label="Cancel" variant="secondary" onPress={() => setIsEditing(false)} />
          </View>
        </>
      ) : (
        <>
          {returnWindow ? (
            <DetailList
              rows={[
                ['Last day to return', formatShortDate(returnWindow.deadlineDate)],
                ['Policy note', returnWindow.sellerPolicyNote],
              ]}
            />
          ) : (
            <AppText variant="body" tone="muted">
              No return deadline recorded.
            </AppText>
          )}
          <FormError message={errorMsg} />
          {isEditable ? (
            <View style={layout.linkRow}>
              <AppButton
                label={returnWindow ? 'Edit Deadline' : 'Add Deadline'}
                variant="secondary"
                onPress={startEditing}
              />
              {returnWindow ? (
                <AppButton
                  label="Remove"
                  accessibilityLabel="Remove return deadline"
                  variant="ghost"
                  loading={isPending}
                  onPress={handleRemove}
                />
              ) : null}
            </View>
          ) : null}
        </>
      )}
    </AppCard>
  );
}
