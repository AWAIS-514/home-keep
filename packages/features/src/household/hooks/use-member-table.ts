import { useState } from 'react';

import { type HouseholdMember, useAuthStore, useHomeKeepDataStore } from '@homekeep/shared';

import { useHouseholdAccess } from './use-household-access';
import { useHouseholdWebChrome } from '../components/web-chrome';

export function useMemberTable() {
  const { services, showToast, useServiceAction } = useHouseholdWebChrome();
  const members = useHomeKeepDataStore((s) => s.members);
  const userId = useAuthStore((s) => s.user?.id);
  const { isOwner } = useHouseholdAccess();
  const { run, errorMsg, setErrorMsg, isPending } = useServiceAction();
  const [changing, setChanging] = useState<HouseholdMember | null>(null);
  const [removing, setRemoving] = useState<HouseholdMember | null>(null);

  const handleRemove = async () => {
    if (!removing) return;
    const removed = await run(() => services.household.remove(removing.userId));
    if (!removed) return;
    setRemoving(null);
    showToast(`${removing.name} was removed.`);
  };

  return {
    members,
    userId,
    isOwner,
    changing,
    setChanging,
    removing,
    setRemoving,
    errorMsg,
    setErrorMsg,
    isPending,
    handleRemove,
  };
}
