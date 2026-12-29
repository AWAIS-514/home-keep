import { useState } from 'react';

import { useHomeKeepDataStore } from '@homekeep/shared';

import { useHouseholdAccess } from './use-household-access';
import { useHouseholdWebChrome } from '../components/web-chrome';

export function useLeaveCard() {
  const { services, showToast, useServiceAction } = useHouseholdWebChrome();
  const householdName = useHomeKeepDataStore((s) => s.householdName);
  const households = useHomeKeepDataStore((s) => s.households);
  const { isOwner, hasOthers } = useHouseholdAccess();
  const { run, errorMsg, setErrorMsg, isPending } = useServiceAction();
  const [isConfirming, setIsConfirming] = useState(false);

  const handleConfirm = async () => {
    const done = await run(() =>
      isOwner ? services.household.delete() : services.household.leave(),
    );
    if (!done) return;
    setIsConfirming(false);
    showToast(isOwner ? `${householdName} was deleted.` : `You left ${householdName}.`);
  };

  return {
    householdName,
    households,
    isOwner,
    hasOthers,
    isConfirming,
    setIsConfirming,
    errorMsg,
    setErrorMsg,
    isPending,
    handleConfirm,
  };
}
