import { useState } from 'react';
import { Alert } from 'react-native';

import { type HouseholdRole, useAuthStore, useHomeKeepDataStore } from '@homekeep/shared';

export function useHousehold() {
  const {
    householdName,
    members = [],
    renameHousehold,
    inviteMember,
    updateMemberRole,
    removeMember,
  } = useHomeKeepDataStore();
  const currentEmail = useAuthStore((s) => s.user?.email);

  const [nameInput, setNameInput] = useState(householdName);
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<HouseholdRole>('member');

  const handleRename = () => {
    if (!nameInput.trim()) return;
    renameHousehold(nameInput.trim());
    Alert.alert('Updated', `Household renamed to ${nameInput.trim()}.`);
  };

  const handleInvite = () => {
    if (!inviteName.trim() || !inviteEmail.trim()) return;
    inviteMember(inviteName.trim(), inviteEmail.trim(), inviteRole);
    setInviteName('');
    setInviteEmail('');
    Alert.alert('Invitation Sent', `Invited ${inviteEmail.trim()} as ${inviteRole}.`);
  };

  const handleLeave = () => {
    const me = members.find((m) => m.email.toLowerCase() === currentEmail?.toLowerCase());
    if (!me) return;
    removeMember(me.userId);
    Alert.alert('Left Household', `You left ${householdName}.`);
  };

  return {
    householdName,
    members,
    currentEmail,
    nameInput,
    setNameInput,
    inviteName,
    setInviteName,
    inviteEmail,
    setInviteEmail,
    inviteRole,
    setInviteRole,
    handleRename,
    handleInvite,
    updateMemberRole,
    removeMember,
    handleLeave,
  };
}
