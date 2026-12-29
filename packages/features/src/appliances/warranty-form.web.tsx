import React, { useState } from 'react';
import { View } from 'react-native';

import {
  type Appliance,
  calculateEstimatedWarrantyEnd,
  getTodayIso,
  type Warranty,
} from '@homekeep/shared';
import { AppButton, usePalette } from '@homekeep/ui';

import { useAppliancesWebChrome } from './components/web-chrome';

const DURATIONS = [12, 24, 36, 60].map((months) => ({
  value: String(months),
  label: months === 12 ? '1 year' : `${months / 12} years`,
}));

const CLAIM_OPTIONS = [
  { value: 'none', label: 'No claim' },
  { value: 'submitted', label: 'Submitted' },
  { value: 'approved', label: 'Approved' },
  { value: 'denied', label: 'Denied' },
];

export function WarrantyForm({
  appliance,
  onDone,
}: {
  appliance: Appliance;
  onDone: () => void;
}): React.JSX.Element {
  const {
    CheckboxField,
    ChoicePills,
    DateField,
    FormError,
    SelectField,
    TextAreaField,
    TextField,
    createLayoutStyles,
    services,
    showToast,
    useServiceAction,
  } = useAppliancesWebChrome();
  const layout = createLayoutStyles(usePalette());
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
        onChange={(value: string) => setField({ isExtended: value === 'extended' })}
      />
      <div className="hk-form">
        <TextField
          label="Provider"
          required
          value={form.provider}
          onChange={(provider: string) => setField({ provider })}
        />
        <DateField
          label="Start date"
          required
          value={form.startDate}
          onChange={(startDate: string) =>
            duration && startDate ? applyDuration(duration, startDate) : setField({ startDate })
          }
        />
        <SelectField
          label="Length"
          hint="Works out an estimated end date"
          placeholder="Choose, or enter the end date"
          options={DURATIONS}
          value={duration}
          onChange={(months: string) =>
            months && form.startDate ? applyDuration(months, form.startDate) : setDuration(months)
          }
        />
        <DateField
          label="End date"
          required
          min={form.startDate || undefined}
          value={form.endDate}
          onChange={(endDate: string) => {
            setDuration('');
            setField({ endDate, isEstimatedEnd: false });
          }}
        />
        <SelectField
          label="Claim status"
          options={CLAIM_OPTIONS}
          value={form.claimStatus ?? 'none'}
          onChange={(claimStatus: string) => setField({ claimStatus })}
        />
        <TextField
          label="Claim reference"
          value={form.claimReference ?? ''}
          onChange={(claimReference: string) => setField({ claimReference })}
        />
        <TextAreaField
          label="Terms and coverage notes"
          wide
          value={form.termsNote ?? ''}
          onChange={(termsNote: string) => setField({ termsNote })}
        />
      </div>
      <CheckboxField
        label="The end date is an estimate"
        checked={form.isEstimatedEnd}
        onChange={(isEstimatedEnd: boolean) => setField({ isEstimatedEnd })}
      />
      <FormError message={errorMsg} />
      <View style={layout.linkRow}>
        <AppButton label="Save Warranty" loading={isPending} onPress={handleSave} />
        <AppButton label="Cancel" variant="secondary" onPress={onDone} />
      </View>
    </>
  );
}
