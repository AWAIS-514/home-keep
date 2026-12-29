import { useState } from 'react';
import { Alert } from 'react-native';

import {
  type HomeKeepServices,
  type HouseholdRole,
  useAuthStore,
  useHomeKeepDataStore,
} from '@homekeep/shared';

import type { ServiceRun } from '../../service-run.types';
import { useHouseholdAccess } from './use-household-access';

const toInviteRole = (role: HouseholdRole): 'admin' | 'member' =>
  role === 'admin' || role === 'owner' ? 'admin' : 'member';

export function useHousehold(services: HomeKeepServices, run: ServiceRun) {
  const householdName = useHomeKeepDataStore((s) => s.householdName);
  const members = useHomeKeepDataStore((s) => s.members);
  const currentEmail = useAuthStore((s) => s.user?.email);
  const { isOwner } = useHouseholdAccess();

  const [nameInput, setNameInput] = useState(householdName);
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<HouseholdRole>('member');

  const handleRename = () => {
    if (!nameInput.trim()) return;
    void run(async () => {
      await services.household.rename(nameInput.trim());
      Alert.alert('Updated', `Household renamed to ${nameInput.trim()}.`);
    });
  };

  const handleInvite = () => {
    if (!inviteEmail.trim()) return;
    void run(async () => {
      await services.household.invite({
        role: toInviteRole(inviteRole),
        email: inviteEmail.trim(),
      });
      setInviteName('');
      setInviteEmail('');
      Alert.alert('Invitation Sent', `Invited ${inviteEmail.trim()} as ${inviteRole}.`);
    });
  };

  const updateMemberRole = (userId: string, role: HouseholdRole) => {
    void run(async () => {
      await services.household.setRole(userId, role);
    });
  };

  const removeMember = (userId: string) => {
    void run(async () => {
      await services.household.remove(userId);
    });
  };

  const handleLeave = () => {
    void run(async () => {
      if (isOwner) {
        await services.household.delete();
        Alert.alert('Household Deleted', `${householdName} was deleted.`);
        return;
      }
      await services.household.leave();
      Alert.alert('Left Household', `You left ${householdName}.`);
    });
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
