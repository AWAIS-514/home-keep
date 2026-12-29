import { useState } from 'react';

import { type Issue, useHomeKeepDataStore } from '@homekeep/shared';

import { useRepairsWebChrome } from '../components/web-chrome';

export function useIssueList() {
  const { services, showToast, useHouseholdAccess, useNavigation, useServiceAction } =
    useRepairsWebChrome();
  const { navigate } = useNavigation();
  const appliances = useHomeKeepDataStore((s) => s.appliances);
  const repairs = useHomeKeepDataStore((s) => s.repairs);
  const { run, errorMsg, isPending } = useServiceAction();
  const { canEdit } = useHouseholdAccess();
  const [editing, setEditing] = useState<Issue | null>(null);
  const [deleting, setDeleting] = useState<Issue | null>(null);

  const handleDelete = async () => {
    if (!deleting) return;
    const deleted = await run(() => services.issues.remove(deleting.id));
    if (!deleted) return;
    setDeleting(null);
    showToast('Issue deleted.');
  };

  return {
    appliances,
    repairs,
    canEdit,
    editing,
    setEditing,
    deleting,
    setDeleting,
    errorMsg,
    isPending,
    handleDelete,
    toggleResolved: (id: string) => run(() => services.issues.toggleResolved(id)),
    navigate,
  };
}
