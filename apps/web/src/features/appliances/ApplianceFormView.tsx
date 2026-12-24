import React, { useMemo, useState } from 'react';
import { View } from 'react-native';

import {
  type Appliance,
  type ApplianceInput,
  type ApplianceStatus,
  getServiceErrorMessage,
  IMAGE_ACCEPT,
  parseAmount,
  useAuthStore,
  useHomeKeepDataStore,
} from '@homekeep/shared';
import { AppButton, AppCard, AppText, usePalette } from '@homekeep/ui';

import {
  CheckboxField,
  DateField,
  FileField,
  FormError,
  PageHeader,
  SelectField,
  TextAreaField,
  TextField,
} from '../../components';
import { showToast } from '../../core/feedback';
import { toFileUpload } from '../../core/files';
import { useNavigation } from '../../core/navigation';
import { services, useServiceAction } from '../../core/services';
import { createWebLayoutStyles } from '../../styles/layout.styles';
import { getCurrencyOptions } from '../account';
import { NotFoundView } from '../not-found';
import { PrivateField, ReadOnlyView, useHouseholdAccess } from '../sharing';
import { CATEGORY_SUGGESTIONS, ROOM_SUGGESTIONS, STATUS_OPTIONS } from './applianceOptions';

export function ApplianceFormView({
  applianceId,
  inModal,
  onSaved,
  onCancel,
}: {
  applianceId?: string;
  inModal?: boolean;
  onSaved?: () => void;
  onCancel?: () => void;
}): React.JSX.Element {
  const { canEdit } = useHouseholdAccess();
  const appliance = useHomeKeepDataStore((s) => s.appliances.find((a) => a.id === applianceId));
  if (applianceId && !appliance) {
    return (
      <NotFoundView
        title="Appliance not found"
        message="It may belong to another household."
        actionLabel="Back to Appliances"
        actionPath="/appliances"
      />
    );
  }
  if (appliance && !canEdit(appliance)) {
    return <ReadOnlyView backPath={`/appliances/${appliance.id}`} />;
  }
  return (
    <ApplianceForm
      key={applianceId ?? 'new'}
      appliance={appliance}
      inModal={inModal}
      onSaved={onSaved}
      onCancel={onCancel}
    />
  );
}

function ApplianceForm({
  appliance,
  inModal,
  onSaved,
  onCancel,
}: {
  appliance?: Appliance;
  inModal?: boolean;
  onSaved?: () => void;
  onCancel?: () => void;
}): React.JSX.Element {
  const layout = createWebLayoutStyles(usePalette());
  const { navigate } = useNavigation();
  const preferredCurrency = useAuthStore((s) => s.user?.preferredCurrency) ?? 'USD';
  const isOnPurchase = useHomeKeepDataStore((s) =>
    s.purchases.some((p) => !p.archived && p.linkedApplianceIds.includes(appliance?.id ?? '')),
  );
  const currencies = useMemo(getCurrencyOptions, []);
  const { run, errorMsg, isPending } = useServiceAction();
  const [form, setForm] = useState({
    name: appliance?.name ?? '',
    category: appliance?.category ?? '',
    brand: appliance?.brand ?? '',
    model: appliance?.model ?? '',
    serialNumber: appliance?.serialNumber ?? '',
    roomLocation: appliance?.roomLocation ?? '',
    purchaseDate: appliance?.purchaseDate ?? '',
    installationDate: appliance?.installationDate ?? '',
    purchasePrice: appliance?.purchasePrice ? String(appliance.purchasePrice) : '',
    currency: appliance?.currency ?? preferredCurrency,
    notes: appliance?.notes ?? '',
  });
  const [status, setStatus] = useState<ApplianceStatus>(appliance?.status ?? 'active');
  const [isPrivate, setIsPrivate] = useState(false);
  const [photo, setPhoto] = useState<File | null>(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const hasPhoto = Boolean(appliance?.imageFileId || appliance?.imageUrl);
  const backPath = appliance ? `/appliances/${appliance.id}` : '/appliances';

  const field = (key: keyof typeof form) => ({
    value: form[key],
    onChange: (value: string) => setForm((current) => ({ ...current, [key]: value })),
  });

  const handleSave = () =>
    run(async () => {
      const input: ApplianceInput = {
        ...form,
        status,
        serialNumber: form.serialNumber.trim() || undefined,
        purchaseDate: form.purchaseDate || undefined,
        installationDate: form.installationDate || undefined,
        purchasePrice: form.purchasePrice.trim() ? parseAmount(form.purchasePrice) : undefined,
        notes: form.notes.trim() || undefined,
      };
      // Read first, so an unsuitable file is reported before anything is saved.
      const upload = photo ? await toFileUpload(photo) : null;
      let id = appliance?.id;
      if (id) await services.appliances.update(id, input);
      else
        id = (await services.appliances.create({ ...input, isPrivate: isPrivate || undefined })).id;
      try {
        if (upload || (removePhoto && hasPhoto)) await services.appliances.setImage(id, upload);
        showToast('Appliance saved.');
      } catch (error) {
        showToast(`Appliance saved, but the photo was not: ${getServiceErrorMessage(error)}`);
      }
      if (onSaved) onSaved();
      else navigate(`/appliances/${id}`, { replace: !appliance });
    });

  return (
    <View style={inModal ? layout.section : [layout.section, layout.formPage]}>
      {!inModal ? (
        <PageHeader
          title={appliance ? 'Edit Appliance' : 'Add Appliance'}
          back={{ to: backPath, label: appliance ? appliance.name : 'Appliances' }}
        />
      ) : null}
      <AppCard style={layout.formCard}>
        <AppText variant="titleSm">Product</AppText>
        <div className="hk-form">
          <TextField label="Product name" required {...field('name')} />
          <TextField
            label="Category"
            required
            suggestions={CATEGORY_SUGGESTIONS}
            {...field('category')}
          />
          <TextField label="Brand" required {...field('brand')} />
          <TextField
            label="Model number"
            required
            hint="On the rating plate; used by the error decoder"
            {...field('model')}
          />
          <TextField label="Serial number" {...field('serialNumber')} />
          <TextField
            label="Room or location"
            required
            suggestions={ROOM_SUGGESTIONS}
            {...field('roomLocation')}
          />
          <SelectField
            label="Status"
            options={STATUS_OPTIONS}
            value={status}
            onChange={(value) => setStatus(value as ApplianceStatus)}
          />
          <FileField
            label="Photo"
            accept={IMAGE_ACCEPT}
            hint={photo ? `Chosen: ${photo.name}` : 'JPG or PNG, up to 10 MB'}
            onSelect={(files) => setPhoto(files[0] ?? null)}
          />
        </div>
        {hasPhoto && !photo ? (
          <CheckboxField
            label="Remove the current photo"
            checked={removePhoto}
            onChange={setRemovePhoto}
          />
        ) : null}
      </AppCard>
      <AppCard style={layout.formCard}>
        <AppText variant="titleSm">Dates and price</AppText>
        {isOnPurchase ? (
          <AppText variant="caption" tone="muted">
            Totals use the price on the linked purchase, not the one here.
          </AppText>
        ) : null}
        <div className="hk-form">
          <DateField label="Purchase date" {...field('purchaseDate')} />
          <DateField label="Installation date" {...field('installationDate')} />
          <TextField label="Purchase price" inputMode="decimal" {...field('purchasePrice')} />
          <SelectField label="Currency" options={currencies} {...field('currency')} />
          <TextAreaField label="Notes" wide {...field('notes')} />
        </div>
      </AppCard>
      {!appliance ? <PrivateField checked={isPrivate} onChange={setIsPrivate} /> : null}
      <FormError message={errorMsg} />
      <View style={layout.linkRow}>
        <AppButton label="Save Appliance" loading={isPending} onPress={handleSave} />
        <AppButton
          label="Cancel"
          variant="secondary"
          onPress={() => (onCancel ? onCancel() : navigate(backPath))}
        />
      </View>
    </View>
  );
}
