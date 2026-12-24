import React, { useState } from 'react';
import { View } from 'react-native';

import {
  formatCurrency,
  formatShortDate,
  getRepairTitle,
  type Repair,
  type RepairStatus,
  useHomeKeepDataStore,
} from '@homekeep/shared';
import { AppButton, AppCard, AppText, StatusPill, usePalette } from '@homekeep/ui';

import {
  ConfirmDialog,
  DetailList,
  FormError,
  PageHeader,
  SelectField,
  WebLink,
} from '../../components';
import { showToast } from '../../core/feedback';
import { useNavigation } from '../../core/navigation';
import { services, useServiceAction } from '../../core/services';
import { createWebLayoutStyles } from '../../styles/layout.styles';
import { AddDocumentCard, DocumentList } from '../documents';
import { useHouseholdAccess } from '../sharing';
import { RepairNotFound } from './RepairFormView';
import { getRepairTone, REPAIR_STATUS_LABELS, REPAIR_STATUS_OPTIONS } from './repairOptions';

export function RepairDetailView({ repairId }: { repairId?: string }): React.JSX.Element {
  const repair = useHomeKeepDataStore((s) => s.repairs.find((r) => r.id === repairId));
  return repair ? <RepairDetail repair={repair} /> : <RepairNotFound />;
}

function RepairDetail({ repair }: { repair: Repair }): React.JSX.Element {
  const layout = createWebLayoutStyles(usePalette());
  const { navigate } = useNavigation();
  const { appliances, documents, issues } = useHomeKeepDataStore();
  const { run, errorMsg, isPending } = useServiceAction();
  const isEditable = useHouseholdAccess().canEdit(repair);
  const [isDeleting, setIsDeleting] = useState(false);

  const title = getRepairTitle(repair);
  const appliance = appliances.find((a) => a.id === repair.applianceId);
  const issue = issues.find((i) => i.id === repair.issueId);
  const files = documents.filter((d) => d.repairId === repair.id);
  const showMoney = (amount?: number) =>
    amount ? formatCurrency(amount, repair.currency) : undefined;

  const handleStatus = async (status: string) => {
    const saved = await run(() =>
      services.repairs.update(repair.id, {
        ...repair,
        problem: title,
        status: status as RepairStatus,
      }),
    );
    if (saved) showToast('Status updated.');
  };

  const handleDelete = async () => {
    const deleted = await run(() => services.repairs.remove(repair.id));
    if (!deleted) return;
    showToast('Repair deleted.');
    navigate('/repairs', { replace: true });
  };

  return (
    <View style={layout.section}>
      <PageHeader
        title={title}
        description={appliance?.name}
        back={{ to: '/repairs', label: 'Repairs' }}
      >
        {isEditable ? (
          <>
            <AppButton
              label="Edit"
              variant="secondary"
              onPress={() => navigate(`/repairs/${repair.id}/edit`)}
            />
            <AppButton label="Delete" variant="ghost" onPress={() => setIsDeleting(true)} />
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
                  appliance ? (
                    <WebLink to={`/appliances/${appliance.id}`}>{appliance.name}</WebLink>
                  ) : undefined,
                ],
                ['Visit date', formatShortDate(repair.visitDate)],
                ['Technician or company', repair.technicianName],
                ['Contact details', repair.technicianContact],
                ['Diagnosis and work done', repair.diagnosis],
                ['Replaced parts', repair.replacedComponents.join(', ')],
                ['Linked issue', issue?.symptoms],
                ['Notes', repair.notes],
              ]}
            />
          </AppCard>

          <AppText variant="titleMd" role="heading" aria-level={2}>
            Invoice and documents
          </AppText>
          {files.length ? <DocumentList documents={files} /> : null}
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
            {isEditable ? (
              <div className="hk-field-narrow">
                <SelectField
                  label="Change status"
                  options={REPAIR_STATUS_OPTIONS}
                  value={repair.status}
                  onChange={handleStatus}
                />
              </div>
            ) : null}
            {!isDeleting ? <FormError message={errorMsg} /> : null}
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

      {isDeleting ? (
        <ConfirmDialog
          title="Delete this repair?"
          message="Its costs leave your totals. Attached files stay with the appliance."
          confirmLabel="Delete Repair"
          isPending={isPending}
          errorMsg={errorMsg}
          onConfirm={handleDelete}
          onClose={() => setIsDeleting(false)}
        />
      ) : null}
    </View>
  );
}
