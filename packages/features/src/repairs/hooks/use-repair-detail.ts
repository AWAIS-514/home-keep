import { useState } from 'react';

import { getRepairTitle, type Repair, type RepairStatus, useHomeKeepDataStore } from '@homekeep/shared';

import { toRepairInput } from '../helpers/to-repair-input.helper';
import { useRepairsWebChrome } from '../components/web-chrome';

export function useRepairDetail(repair: Repair) {
  const { services, showToast, useHouseholdAccess, useNavigation, useServiceAction } =
    useRepairsWebChrome();
  const { navigate } = useNavigation();
  const appliances = useHomeKeepDataStore((s) => s.appliances);
  const documents = useHomeKeepDataStore((s) => s.documents);
  const issues = useHomeKeepDataStore((s) => s.issues);
  const { run, errorMsg, isPending } = useServiceAction();
  const isEditable = useHouseholdAccess().canEdit(repair);
  const [isDeleting, setIsDeleting] = useState(false);

  const title = getRepairTitle(repair);
  const appliance = appliances.find((a) => a.id === repair.applianceId);
  const issue = issues.find((i) => i.id === repair.issueId);
  const files = documents.filter((d) => d.repairId === repair.id);

  const handleStatus = async (status: string) => {
    const saved = await run(() =>
      services.repairs.update(repair.id, toRepairInput(repair, status as RepairStatus)),
    );
    if (saved) showToast('Status updated.');
  };

  const handleDelete = async () => {
    const deleted = await run(() => services.repairs.remove(repair.id));
    if (!deleted) return;
    showToast('Repair deleted.');
    navigate('/repairs', { replace: true });
  };

  return {
    title,
    appliance,
    issue,
    files,
    isEditable,
    isDeleting,
    setIsDeleting,
    errorMsg,
    isPending,
    handleStatus,
    handleDelete,
    navigate,
  };
}
