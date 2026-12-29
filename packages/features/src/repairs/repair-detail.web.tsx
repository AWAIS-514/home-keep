import React from 'react';
import { View } from 'react-native';

import { formatCurrency, formatShortDate, type Repair } from '@homekeep/shared';
import { AppButton, AppCard, AppText, StatusPill, usePalette } from '@homekeep/ui';

import { getRepairTone } from './helpers/get-repair-tone.helper';
import { REPAIR_STATUS_LABELS, REPAIR_STATUS_OPTIONS } from './repair-options';
import { useRepairsWebChrome } from './components/web-chrome';
import { useRepairDetail } from './hooks/use-repair-detail';

export function RepairDetail({ repair }: { repair: Repair }): React.JSX.Element {
  const {
    AddDocumentCard,
    ConfirmDialog,
    DetailList,
    DocumentList,
    FormError,
    PageHeader,
    SelectField,
    WebLink,
    createLayoutStyles,
  } = useRepairsWebChrome();
  const layout = createLayoutStyles(usePalette());
  const vm = useRepairDetail(repair);
  const showMoney = (amount?: number) =>
    amount ? formatCurrency(amount, repair.currency) : undefined;

  return (
    <View style={layout.section}>
      <PageHeader
        title={vm.title}
        description={vm.appliance?.name}
        back={{ to: '/repairs', label: 'Repairs' }}
      >
        {vm.isEditable ? (
          <>
            <AppButton
              label="Edit"
              variant="secondary"
              onPress={() => vm.navigate(`/repairs/${repair.id}/edit`)}
            />
            <AppButton label="Delete" variant="ghost" onPress={() => vm.setIsDeleting(true)} />
          </>
        ) : null}
      </PageHeader>

      <div className="hk-split">
        <div>
          <AppCard style={layout.formCard}>
            <DetailList
              rows={[
                [
                  'Appliance',
                  vm.appliance ? (
                    <WebLink to={`/appliances/${vm.appliance.id}`}>{vm.appliance.name}</WebLink>
                  ) : undefined,
                ],
                ['Visit date', formatShortDate(repair.visitDate)],
                ['Technician or company', repair.technicianName],
                ['Contact details', repair.technicianContact],
                ['Diagnosis and work done', repair.diagnosis],
                ['Replaced parts', repair.replacedComponents.join(', ')],
                ['Linked issue', vm.issue?.symptoms],
                ['Notes', repair.notes],
              ]}
            />
          </AppCard>

          <AppText variant="titleMd" role="heading" aria-level={2}>
            Invoice and documents
          </AppText>
          {vm.files.length ? <DocumentList documents={vm.files} /> : null}
          <AddDocumentCard repairId={repair.id} />
        </div>
        <div>
          <AppCard style={layout.formCard}>
            <View style={layout.linkRow}>
              <StatusPill
                label={REPAIR_STATUS_LABELS[repair.status]}
                tone={getRepairTone(repair)}
              />
            </View>
            {vm.isEditable ? (
              <div className="hk-field-narrow">
                <SelectField
                  label="Change status"
                  options={REPAIR_STATUS_OPTIONS}
                  value={repair.status}
                  onChange={vm.handleStatus}
                />
              </div>
            ) : null}
            {!vm.isDeleting ? <FormError message={vm.errorMsg} /> : null}
          </AppCard>

          <AppCard style={layout.formCard}>
            <AppText variant="titleSm">Costs</AppText>
            <DetailList
              rows={[
                ['Labour', showMoney(repair.labourCost)],
                ['Parts', showMoney(repair.partsCost)],
                ['Call-out, tax and other', showMoney(repair.otherCost)],
                ['Total', formatCurrency(repair.totalCost, repair.currency)],
              ]}
            />
          </AppCard>
        </div>
      </div>

      {vm.isDeleting ? (
        <ConfirmDialog
          title="Delete this repair?"
          message="Its costs leave your totals. Attached files stay with the appliance."
          confirmLabel="Delete Repair"
          isPending={vm.isPending}
          errorMsg={vm.errorMsg}
          onConfirm={vm.handleDelete}
          onClose={() => vm.setIsDeleting(false)}
        />
      ) : null}
    </View>
  );
}
