import React, { useMemo } from 'react';
import { View } from 'react-native';

import { formatCurrency, getRepairTitle, type Repair, type RepairStatus, UPLOAD_ACCEPT } from '@homekeep/shared';
import { AppButton, AppCard, AppText, usePalette } from '@homekeep/ui';

import { REPAIR_STATUS_OPTIONS } from './repair-options';
import { useRepairsWebChrome } from './components/web-chrome';
import { useRepairForm } from './hooks/use-repair-form';

export function RepairForm({
  repair,
  inModal,
  onSaved,
  onCancel,
}: {
  repair?: Repair;
  inModal?: boolean;
  onSaved?: () => void;
  onCancel?: () => void;
}): React.JSX.Element {
  const {
    DateField,
    FileField,
    FormError,
    PageHeader,
    SelectField,
    TextAreaField,
    TextField,
    createLayoutStyles,
    getCurrencyOptions,
    useNavigation,
  } = useRepairsWebChrome();
  const layout = createLayoutStyles(usePalette());
  const { navigate } = useNavigation();
  const vm = useRepairForm(repair, onSaved);
  const { draft, setField } = vm;
  const currencies = useMemo(getCurrencyOptions, [getCurrencyOptions]);
  const backPath = repair ? `/repairs/${repair.id}` : '/repairs';

  return (
    <View style={inModal ? layout.section : [layout.section, layout.formPage]}>
      {!inModal ? (
        <PageHeader
          title={repair ? 'Edit Repair' : 'Add Repair'}
          back={{ to: backPath, label: repair ? getRepairTitle(repair) : 'Repairs' }}
        />
      ) : null}
      <AppCard style={layout.formCard}>
        <AppText variant="titleSm">Problem</AppText>
        <div className="hk-form">
          <SelectField
            label="Appliance"
            required
            placeholder="Choose an appliance"
            options={vm.appliances.map((a) => ({ value: a.id, label: a.name }))}
            value={draft.applianceId}
            onChange={vm.chooseAppliance}
          />
          {vm.linkableIssues.length ? (
            <SelectField
              label="Linked issue"
              placeholder="None"
              hint="Marked as solved once the repair is finished"
              options={vm.linkableIssues.map((i) => ({ value: i.id, label: i.symptoms }))}
              value={draft.issueId}
              onChange={(issueId: string) => setField({ issueId })}
            />
          ) : null}
          <SelectField
            label="Status"
            required
            options={REPAIR_STATUS_OPTIONS}
            value={draft.status}
            onChange={(status: string) => setField({ status: status as RepairStatus })}
          />
          <TextAreaField
            label="What is wrong?"
            required
            wide
            value={draft.problem}
            onChange={(problem: string) => setField({ problem })}
          />
        </div>
      </AppCard>

      <AppCard style={layout.formCard}>
        <AppText variant="titleSm">Visit and diagnosis</AppText>
        <div className="hk-form">
          <DateField
            label="Visit date"
            required
            hint="Use the planned date if the visit is still to come"
            value={draft.visitDate}
            onChange={(visitDate: string) => setField({ visitDate })}
          />
          <TextField
            label="Technician or company"
            hint="Needed once it is repaired"
            value={draft.technicianName}
            onChange={(technicianName: string) => setField({ technicianName })}
          />
          <TextField
            label="Contact details"
            hint="Phone or email"
            value={draft.technicianContact}
            onChange={(technicianContact: string) => setField({ technicianContact })}
          />
          <TextAreaField
            label="Diagnosis and work done"
            hint="Needed once it is repaired"
            value={draft.diagnosis}
            onChange={(diagnosis: string) => setField({ diagnosis })}
          />
          <TextAreaField
            label="Replaced parts"
            hint="One per line"
            value={draft.replacedComponents}
            onChange={(replacedComponents: string) => setField({ replacedComponents })}
          />
        </div>
      </AppCard>

      <AppCard style={layout.formCard}>
        <AppText variant="titleSm">Costs</AppText>
        <div className="hk-form">
          <SelectField
            label="Currency"
            required
            options={currencies}
            value={draft.currency}
            onChange={(currency: string) => setField({ currency })}
          />
          <TextField
            label="Labour"
            inputMode="decimal"
            value={draft.labour}
            onChange={(labour: string) => setField({ labour })}
          />
          <TextField
            label="Parts"
            inputMode="decimal"
            value={draft.parts}
            onChange={(parts: string) => setField({ parts })}
          />
          <TextField
            label="Call-out, tax and other"
            inputMode="decimal"
            value={draft.other}
            onChange={(other: string) => setField({ other })}
          />
        </div>
        <View style={layout.rowBetween}>
          <AppText variant="titleSm">Total</AppText>
          <AppText variant="titleSm" tone="copper">
            {formatCurrency(vm.total, draft.currency)}
          </AppText>
        </View>
      </AppCard>

      <AppCard style={layout.formCard}>
        <AppText variant="titleSm">Notes and invoice</AppText>
        <div className="hk-form">
          <TextAreaField
            label="Notes"
            value={draft.notes}
            onChange={(notes: string) => setField({ notes })}
          />
          {!repair ? (
            <FileField
              label="Invoice"
              accept={UPLOAD_ACCEPT}
              hint={vm.invoice ? `Chosen: ${vm.invoice.name}` : 'PDF, JPG or PNG, up to 10 MB'}
              onSelect={(files: File[]) => vm.setInvoice(files[0] ?? null)}
            />
          ) : null}
        </div>
      </AppCard>

      <FormError message={vm.errorMsg} />
      <View style={layout.linkRow}>
        <AppButton
          label={repair ? 'Save Changes' : 'Save Repair'}
          loading={vm.isPending}
          onPress={vm.handleSave}
        />
        <AppButton
          label="Cancel"
          variant="secondary"
          onPress={() => (onCancel ? onCancel() : navigate(backPath))}
        />
      </View>
    </View>
  );
}
