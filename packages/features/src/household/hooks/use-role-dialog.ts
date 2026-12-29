import { useState } from 'react';

import type { HouseholdMember } from '@homekeep/shared';

import { getRoleChoice, type RoleChoice } from '../household-options';
import { useHouseholdWebChrome } from '../components/web-chrome';

export function useRoleDialog(member: HouseholdMember, onClose: () => void) {
  const { services, showToast, useServiceAction } = useHouseholdWebChrome();
  const { run, errorMsg, isPending } = useServiceAction();
  const [choice, setChoice] = useState<RoleChoice>(getRoleChoice(member));

  const handleSave = async () => {
    const saved = await run(async () => {
      await services.household.setRole(member.userId, choice === 'editor' ? 'member' : choice);
      if (choice === 'editor') await services.household.setCanEditShared(member.userId, true);
    });
    if (!saved) return;
    showToast('Role updated.');
    onClose();
  };

  return { choice, setChoice, errorMsg, isPending, handleSave };
}
