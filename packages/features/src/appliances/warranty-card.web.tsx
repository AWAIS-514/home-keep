import React, { useState } from 'react';
import { View } from 'react-native';

import { type Appliance, formatShortDate } from '@homekeep/shared';
import { AppButton, AppCard, AppText, StatusPill, usePalette } from '@homekeep/ui';

import { COVERAGE_STATE_LABELS } from './appliance-options';
import { useAppliancesWebChrome } from './components/web-chrome';
import { WarrantyForm } from './warranty-form.web';
import { WarrantyMeter } from './warranty-meter.web';

const CLAIM_LABELS: Readonly<Record<string, string>> = {
  none: 'No claim',
  submitted: 'Submitted',
  approved: 'Approved',
  denied: 'Denied',
};

export function WarrantyCard({ appliance }: { appliance: Appliance }): React.JSX.Element {
  const {
    ConfirmDialog,
    DetailList,
    createLayoutStyles,
    services,
    showToast,
    useHouseholdAccess,
    useServiceAction,
  } = useAppliancesWebChrome();
  const layout = createLayoutStyles(usePalette());
  const { run, errorMsg, isPending } = useServiceAction();
  const [mode, setMode] = useState<'view' | 'edit' | 'remove'>('view');
  const { canEdit } = useHouseholdAccess();
  const { warranty } = appliance;

  const handleRemove = async () => {
    const removed = await run(() => services.appliances.removeWarranty(appliance.id));
    if (!removed) return;
    setMode('view');
    showToast('Warranty removed.');
  };

  return (
    <AppCard style={layout.formCard}>
      <View style={layout.rowBetween}>
        <AppText variant="titleSm">Warranty</AppText>
        {warranty ? (
          <StatusPill
            label={COVERAGE_STATE_LABELS[warranty.state]}
            tone={
              warranty.state === 'expired'
                ? 'danger'
                : warranty.state === 'active'
                  ? 'sage'
                  : 'copper'
            }
          />
        ) : null}
      </View>
      {mode === 'edit' ? (
        <WarrantyForm appliance={appliance} onDone={() => setMode('view')} />
      ) : (
        <>
          {warranty ? (
            <>
              <DetailList
                rows={[
                  ['Provider', warranty.provider],
                  ['Type', warranty.isExtended ? 'Extended' : 'Standard'],
                  ['Starts', formatShortDate(warranty.startDate)],
                  [
                    'Ends',
                    `${formatShortDate(warranty.endDate)} (${warranty.isEstimatedEnd ? 'estimated' : 'confirmed'})`,
                  ],
                  ['Terms', warranty.termsNote],
                  ['Claim', CLAIM_LABELS[warranty.claimStatus ?? 'none']],
                  ['Claim reference', warranty.claimReference],
                ]}
              />
              <WarrantyMeter warranty={warranty} label="Coverage remaining" />
            </>
          ) : (
            <AppText variant="body" tone="muted">
              No warranty recorded yet.
            </AppText>
          )}
          {canEdit(appliance) ? (
            <View style={layout.linkRow}>
              <AppButton
                label={warranty ? 'Edit Warranty' : 'Add Warranty'}
                variant="secondary"
                onPress={() => setMode('edit')}
              />
              {warranty ? (
                <AppButton
                  label="Remove"
                  accessibilityLabel="Remove warranty"
                  variant="ghost"
                  onPress={() => setMode('remove')}
                />
              ) : null}
            </View>
          ) : null}
        </>
      )}
      {mode === 'remove' ? (
        <ConfirmDialog
          title="Remove this warranty?"
          message="Its dates, terms and claim details will be deleted."
          confirmLabel="Remove Warranty"
          isPending={isPending}
          errorMsg={errorMsg}
          onConfirm={handleRemove}
          onClose={() => setMode('view')}
        />
      ) : null}
    </AppCard>
  );
}
