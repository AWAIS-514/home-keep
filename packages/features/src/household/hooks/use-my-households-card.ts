import { useState } from 'react';

import { useHomeKeepDataStore } from '@homekeep/shared';

import { useHouseholdWebChrome } from '../components/web-chrome';
import { readInvitationCode } from '../helpers/read-invitation-code.helper';

export function useMyHouseholdsCard() {
  const { services, showToast, useNavigation, useServiceAction } = useHouseholdWebChrome();
  const { navigate } = useNavigation();
  const households = useHomeKeepDataStore((s) => s.households);
  const householdId = useHomeKeepDataStore((s) => s.householdId);
  const { run, errorMsg, setErrorMsg, isPending } = useServiceAction();
  const [name, setName] = useState('');
  const [invitation, setInvitation] = useState('');

  const handleOpen = async (id: string, label: string) => {
    const opened = await run(() => services.household.switchTo(id));
    if (opened) showToast(`${label} is open.`);
  };

  const handleCreate = async () => {
    const created = await run(() => services.household.create(name));
    if (!created) return;
    setName('');
    showToast('Household created.');
  };

  const handleJoin = () => {
    const code = readInvitationCode(invitation);
    if (!code) return setErrorMsg('Paste the invitation link first.');
    navigate(`/join/${encodeURIComponent(code)}`);
  };

  return {
    households,
    householdId,
    name,
    setName,
    invitation,
    setInvitation,
    errorMsg,
    isPending,
    handleOpen,
    handleCreate,
    handleJoin,
  };
}
