import { useState } from 'react';

import {
  calculateRepairTotal,
  getRepairTitle,
  getServiceErrorMessage,
  getTodayIso,
  parseAmount,
  type Repair,
  type RepairInput,
  type RepairStatus,
  useAuthStore,
  useHomeKeepDataStore,
} from '@homekeep/shared';

import { showToast } from '../../core/feedback';
import { toFileUpload } from '../../core/files';
import { useNavigation } from '../../core/navigation';
import { services, useServiceAction } from '../../core/services';

const toText = (amount?: number): string => (amount ? String(amount) : '');
const toAmount = (text: string): number => (text.trim() ? parseAmount(text) : 0);

export function useRepairForm(repair?: Repair, onSaved?: () => void) {
  const { navigate, query } = useNavigation();
  const { appliances, issues } = useHomeKeepDataStore();
  const preferredCurrency = useAuthStore((s) => s.user?.preferredCurrency) ?? 'USD';
  const { run, errorMsg, isPending } = useServiceAction();
  const [invoice, setInvoice] = useState<File | null>(null);

  const [draft, setDraft] = useState(() => {
    const issue = issues.find((i) => i.id === query.get('issue'));
    return {
      applianceId: repair?.applianceId ?? issue?.applianceId ?? query.get('appliance') ?? '',
      issueId: repair ? (repair.issueId ?? '') : (issue?.id ?? ''),
      problem: repair ? getRepairTitle(repair) : (issue?.symptoms ?? ''),
      status: repair?.status ?? ('reported' as RepairStatus),
      visitDate: repair?.visitDate ?? getTodayIso(),
      technicianName: repair?.technicianName ?? '',
      technicianContact: repair?.technicianContact ?? '',
      diagnosis: repair?.diagnosis ?? '',
      replacedComponents: repair?.replacedComponents.join('\n') ?? '',
      labour: toText(repair?.labourCost),
      parts: toText(repair?.partsCost),
      other: toText(repair?.otherCost),
      currency: repair?.currency ?? preferredCurrency,
      notes: repair?.notes ?? '',
    };
  });
  const setField = (patch: Partial<typeof draft>) =>
    setDraft((current) => ({ ...current, ...patch }));

  const linkableIssues = issues.filter(
    (i) => i.applianceId === draft.applianceId && (i.status === 'open' || i.id === draft.issueId),
  );

  const costs = {
    labourCost: toAmount(draft.labour),
    partsCost: toAmount(draft.parts),
    otherCost: toAmount(draft.other),
  };

  const toInput = (): RepairInput => ({
    applianceId: draft.applianceId,
    issueId: draft.issueId || undefined,
    problem: draft.problem,
    status: draft.status,
    visitDate: draft.visitDate,
    technicianName: draft.technicianName,
    technicianContact: draft.technicianContact,
    diagnosis: draft.diagnosis,
    replacedComponents: draft.replacedComponents
      .split('\n')
      .map((part) => part.trim())
      .filter(Boolean),
    ...costs,
    otherCost: costs.otherCost === 0 ? undefined : costs.otherCost,
    currency: draft.currency,
    notes: draft.notes,
  });

  const handleSave = () =>
    run(async () => {
      if (repair) {
        await services.repairs.update(repair.id, toInput());
        showToast('Repair updated.');
        if (onSaved) onSaved();
        else navigate(`/repairs/${repair.id}`);
        return;
      }
      // Checked first, so a bad file is reported while the form can still be corrected.
      const upload = invoice && (await toFileUpload(invoice));
      const saved = await services.repairs.create(toInput());
      try {
        if (upload) {
          await services.documents.upload(
            { title: upload.name, type: 'invoice', repairId: saved.id },
            upload,
          );
        }
        showToast('Repair saved.');
      } catch (error) {
        // The repair exists now, so the person is sent to it rather than saving it twice.
        showToast(`Repair saved, but the invoice was not: ${getServiceErrorMessage(error)}`);
      }
      if (onSaved) onSaved();
      else navigate(`/repairs/${saved.id}`, { replace: true });
    });

  return {
    appliances,
    linkableIssues,
    draft,
    setField,
    // An issue belongs to one appliance, so the link does not survive a change.
    chooseAppliance: (applianceId: string) => setField({ applianceId, issueId: '' }),
    total: calculateRepairTotal({
      labourCost: costs.labourCost || 0,
      partsCost: costs.partsCost || 0,
      otherCost: costs.otherCost || 0,
    }),
    invoice,
    setInvoice,
    errorMsg,
    isPending,
    handleSave,
  };
}
