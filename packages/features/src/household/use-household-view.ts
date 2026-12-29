import { useState } from 'react';

import { useHomeKeepDataStore } from '@homekeep/shared';

import { useHouseholdAccess } from './hooks/use-household-access';

export function useHouseholdView() {
  const householdId = useHomeKeepDataStore((s) => s.householdId);
  const householdName = useHomeKeepDataStore((s) => s.householdName);
  const { role, isOwner } = useHouseholdAccess();
  const [isRenaming, setIsRenaming] = useState(false);

  return { householdId, householdName, role, isOwner, isRenaming, setIsRenaming };
}
