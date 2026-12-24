import React, { useState } from 'react';
import { View } from 'react-native';

import {
  type Appliance,
  calculateEstimatedWarrantyEnd,
  formatShortDate,
  getTodayIso,
  type Warranty,
} from '@homekeep/shared';
import { AppButton, AppCard, AppText, StatusPill, usePalette } from '@homekeep/ui';

import {
  CheckboxField,
  ChoicePills,
  ConfirmDialog,
  DateField,
  DetailList,
  FormError,
  SelectField,
  TextAreaField,
  TextField,
} from '../../components';
import { showToast } from '../../core/feedback';
import { services, useServiceAction } from '../../core/services';
import { createWebLayoutStyles } from '../../styles/layout.styles';
import { useHouseholdAccess } from '../sharing';
import { COVERAGE_STATE_LABELS } from './applianceOptions';
import { WarrantyMeter } from './WarrantyMeter';

const DURATIONS = [12, 24, 36, 60].map((months) => ({
  value: String(months),
  label: months === 12 ? '1 year' : `${months / 12} years`,
}));

const CLAIM_LABELS: Readonly<Record<string, string>> = {
  none: 'No claim',
  submitted: 'Submitted',
  approved: 'Approved',
  denied: 'Denied',
};
const CLAIM_OPTIONS = Object.entries(CLAIM_LABELS).map(([value, label]) => ({ value, label }));

export function WarrantyCard({ appliance }: { appliance: Appliance }): React.JSX.Element {
  const layout = createWebLayoutStyles(usePalette());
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

function WarrantyForm({
  appliance,
  onDone,
}: {
  appliance: Appliance;
  onDone: () => void;
}): React.JSX.Element {
  const layout = createWebLayoutStyles(usePalette());
  const { run, errorMsg, isPending } = useServiceAction();
  const [form, setForm] = useState<Omit<Warranty, 'id' | 'applianceId' | 'state'>>(() => {
    if (appliance.warranty) return appliance.warranty;
    const startDate = appliance.purchaseDate ?? getTodayIso();
    return {
      provider: `${appliance.brand} standard warranty`,
      isExtended: false,
      startDate,
      endDate: calculateEstimatedWarrantyEnd(startDate, 12),
      isEstimatedEnd: true,
    };
  });
  const [duration, setDuration] = useState('');
  const setField = (patch: Partial<typeof form>) =>
    setForm((current) => ({ ...current, ...patch }));

  const applyDuration = (months: string, startDate: string) => {
    setDuration(months);
    setField({
      startDate,
      endDate: calculateEstimatedWarrantyEnd(startDate, Number(months)),
      isEstimatedEnd: true,
    });
  };

  const handleSave = async () => {
    const saved = await run(() =>
      services.appliances.saveWarranty(appliance.id, {
        provider: form.provider,
        isExtended: form.isExtended,
        startDate: form.startDate,
        endDate: form.endDate,
        isEstimatedEnd: form.isEstimatedEnd,
        termsNote: form.termsNote?.trim() || undefined,
        claimStatus: form.claimStatus,
        claimReference: form.claimReference?.trim() || undefined,
      }),
    );
    if (!saved) return;
    showToast('Warranty saved.');
    onDone();
  };

  return (
    <>
      <ChoicePills
        label="Warranty type"
        options={[
          { value: 'standard', label: 'Standard' },
          { value: 'extended', label: 'Extended' },
        ]}
        value={form.isExtended ? 'extended' : 'standard'}
        onChange={(value) => setField({ isExtended: value === 'extended' })}
      />
      <div className="hk-form">
        <TextField
          label="Provider"
          required
          value={form.provider}
          onChange={(provider) => setField({ provider })}
        />
        <DateField
          label="Start date"
          required
          value={form.startDate}
          onChange={(startDate) =>
            duration && startDate ? applyDuration(duration, startDate) : setField({ startDate })
          }
        />
        <SelectField
          label="Length"
          hint="Works out an estimated end date"
          placeholder="Choose, or enter the end date"
          options={DURATIONS}
          value={duration}
          onChange={(months) =>
            months && form.startDate ? applyDuration(months, form.startDate) : setDuration(months)
          }
        />
        <DateField
          label="End date"
          required
          min={form.startDate || undefined}
          value={form.endDate}
          onChange={(endDate) => {
            setDuration('');
            setField({ endDate, isEstimatedEnd: false });
          }}
        />
        <SelectField
          label="Claim status"
          options={CLAIM_OPTIONS}
          value={form.claimStatus ?? 'none'}
          onChange={(claimStatus) => setField({ claimStatus })}
        />
        <TextField
          label="Claim reference"
          value={form.claimReference ?? ''}
          onChange={(claimReference) => setField({ claimReference })}
        />
        <TextAreaField
          label="Terms and coverage notes"
          wide
          value={form.termsNote ?? ''}
          onChange={(termsNote) => setField({ termsNote })}
        />
      </div>
      <CheckboxField
        label="The end date is an estimate"
        checked={form.isEstimatedEnd}
        onChange={(isEstimatedEnd) => setField({ isEstimatedEnd })}
      />
      <FormError message={errorMsg} />
      <View style={layout.linkRow}>
        <AppButton label="Save Warranty" loading={isPending} onPress={handleSave} />
        <AppButton label="Cancel" variant="secondary" onPress={onDone} />
      </View>
    </>
  );
}
