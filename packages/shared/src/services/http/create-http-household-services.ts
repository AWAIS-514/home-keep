import {
  acceptHouseholdInviteApi,
  createHouseholdApi,
  createHouseholdInviteApi,
  deleteHouseholdApi,
  getHouseholdApi,
  listHouseholdsApi,
  listMyInvitesApi,
  mapBackendHousehold,
  mapBackendHouseholdRole,
  mapBackendHouseholdSummary,
  removeHouseholdMemberApi,
  transferOwnershipApi,
  updateHouseholdApi,
  updateHouseholdMemberApi,
} from '../../api/http';
import type { BackendHouseholdDto } from '../../api/http';
import type { HouseholdInvitation, Workspace } from '../../api/schemas';
import { householdsKeys } from '../../query';
import { useAuthStore, useHomeKeepDataStore } from '../../state';
import { ServiceError } from '../service-error';
import type { HomeKeepServices } from '../services.types';
import type { HttpDomainServicesOptions } from './http-domain-services-options.types';

export function createHttpHouseholdServices({
  client,
  queryClient,
}: HttpDomainServicesOptions): HomeKeepServices['household'] {
  const invalidateHouseholds = async (id?: string) => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: householdsKeys.all }),
      ...(id ? [queryClient.invalidateQueries({ queryKey: householdsKeys.detail(id) })] : []),
    ]);
  };

  const syncHouseholdState = async (activeHouseholdId?: string) => {
    const userId = useAuthStore.getState().user?.id;
    const rawList = await listHouseholdsApi(client);
    const summaries = rawList.map((h) => mapBackendHouseholdSummary(h, userId));
    const targetId = activeHouseholdId ?? useHomeKeepDataStore.getState().householdId ?? rawList[0]?.id;

    let detail: BackendHouseholdDto | undefined;
    if (targetId) {
      detail = await getHouseholdApi(client, targetId).catch(() =>
        rawList.find((h) => h.id === targetId),
      );
    }
    if (!detail && rawList[0]) {
      detail = rawList[0];
    }

    if (detail) {
      const mapped = mapBackendHousehold(detail);
      useHomeKeepDataStore.getState().updateWorkspace({
        householdId: mapped.id,
        householdName: mapped.name,
        members: mapped.members,
      });
      useHomeKeepDataStore.setState({ households: summaries });
    } else {
      useHomeKeepDataStore.getState().updateWorkspace({
        householdId: '',
        householdName: '',
        members: [],
      });
      useHomeKeepDataStore.setState({ households: [] });
    }
  };

  const resolveMemberId = async (householdId: string, userIdOrMemberId: string): Promise<string> => {
    const detail = await getHouseholdApi(client, householdId);
    const match = (detail.members ?? []).find(
      (m) => m.userId === userIdOrMemberId || m.id === userIdOrMemberId,
    );
    if (!match) {
      throw new ServiceError('not_found', 'Household member not found.');
    }
    return match.id;
  };

  return {
    create: async (name) => {
      const created = await createHouseholdApi(client, name);
      await syncHouseholdState(created.id);
      await invalidateHouseholds(created.id);
    },

    switchTo: async (householdId) => {
      await syncHouseholdState(householdId);
      await invalidateHouseholds(householdId);
    },

    join: async (code) => {
      const joined = await acceptHouseholdInviteApi(client, code);
      await syncHouseholdState(joined.id);
      await invalidateHouseholds(joined.id);
    },

    getInvitation: async (code) => {
      const invites = await listMyInvitesApi(client);
      const match = invites.find((inv) => inv.id === code || inv.householdId === code);
      if (!match) {
        throw new ServiceError('not_found', 'Invitation not found or expired.');
      }
      return {
        householdName: match.household?.name ?? 'HomeKeep household',
        invitedBy: match.invitedBy?.name ?? match.invitedBy?.email ?? 'Household owner',
        role: mapBackendHouseholdRole(match.role),
      };
    },

    leave: async () => {
      const householdId = useHomeKeepDataStore.getState().householdId;
      const userId = useAuthStore.getState().user?.id;
      if (!householdId || !userId) {
        throw new ServiceError('not_found', 'No active household found.');
      }
      const memberId = await resolveMemberId(householdId, userId);
      await removeHouseholdMemberApi(client, householdId, memberId);
      await syncHouseholdState();
      await invalidateHouseholds(householdId);
    },

    readRecords: async (householdId): Promise<Workspace> => {
      const detail = await getHouseholdApi(client, householdId);
      const mapped = mapBackendHousehold(detail);
      const state = useHomeKeepDataStore.getState();
      return {
        householdId: mapped.id,
        householdName: mapped.name,
        members: mapped.members,
        invitations: state.invitations,
        appliances: state.appliances,
        purchases: state.purchases,
        issues: state.issues,
        repairs: state.repairs,
        maintenance: state.maintenance,
        documents: state.documents,
        reminders: state.reminders,
        activities: state.activities,
        notifications: state.notifications,
      };
    },

    rename: async (name) => {
      const householdId = useHomeKeepDataStore.getState().householdId;
      if (!householdId) {
        throw new ServiceError('not_found', 'No active household found.');
      }
      const updated = await updateHouseholdApi(client, householdId, name);
      const state = useHomeKeepDataStore.getState();
      useHomeKeepDataStore.getState().updateWorkspace({
        householdName: updated.name,
      });
      useHomeKeepDataStore.setState({
        households: state.households.map((h) =>
          h.id === householdId ? { ...h, name: updated.name } : h,
        ),
      });
      await invalidateHouseholds(householdId);
    },

    invite: async (input) => {
      const householdId = useHomeKeepDataStore.getState().householdId;
      const currentUser = useAuthStore.getState().user;
      if (!householdId) {
        throw new ServiceError('not_found', 'No active household found.');
      }
      if (!input.email) {
        throw new ServiceError('invalid_input', 'Enter an email address to send an invitation.');
      }
      const member = await createHouseholdInviteApi(client, householdId, {
        email: input.email,
        role: input.role === 'admin' ? 'administrator' : 'member',
      });
      const invitation: HouseholdInvitation = {
        code: member.id,
        email: member.invitedEmail,
        role: mapBackendHouseholdRole(member.role),
        invitedBy: currentUser?.name ?? 'Owner',
        expiresOn:
          member.inviteExpiresAt?.slice(0, 10) ??
          new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
      };
      const state = useHomeKeepDataStore.getState();
      useHomeKeepDataStore.getState().updateWorkspace({
        invitations: [invitation, ...state.invitations],
      });
      await syncHouseholdState(householdId);
      await invalidateHouseholds(householdId);
      return invitation;
    },

    cancelInvitation: async (code) => {
      const householdId = useHomeKeepDataStore.getState().householdId;
      if (!householdId) return;
      const memberId = await resolveMemberId(householdId, code).catch(() => code);
      await removeHouseholdMemberApi(client, householdId, memberId);
      const state = useHomeKeepDataStore.getState();
      useHomeKeepDataStore.getState().updateWorkspace({
        invitations: state.invitations.filter((inv) => inv.code !== code),
      });
      await syncHouseholdState(householdId);
      await invalidateHouseholds(householdId);
    },

    setRole: async (userId, role) => {
      const householdId = useHomeKeepDataStore.getState().householdId;
      if (!householdId) {
        throw new ServiceError('not_found', 'No active household found.');
      }
      const memberId = await resolveMemberId(householdId, userId);
      if (role === 'owner') {
        await transferOwnershipApi(client, householdId, memberId);
      } else {
        await updateHouseholdMemberApi(client, householdId, memberId, {
          role: role === 'admin' ? 'administrator' : 'member',
        });
      }
      await syncHouseholdState(householdId);
      await invalidateHouseholds(householdId);
    },

    setCanEditShared: async (userId, canEditShared) => {
      const householdId = useHomeKeepDataStore.getState().householdId;
      if (!householdId) {
        throw new ServiceError('not_found', 'No active household found.');
      }
      const memberId = await resolveMemberId(householdId, userId);
      const level = canEditShared ? 'edit' : 'view';
      await updateHouseholdMemberApi(client, householdId, memberId, {
        permissions: {
          appliances: level,
          purchases: level,
          documents: level,
          repairs: level,
          maintenance: level,
        },
      });
      await syncHouseholdState(householdId);
      await invalidateHouseholds(householdId);
    },

    remove: async (userId) => {
      const householdId = useHomeKeepDataStore.getState().householdId;
      if (!householdId) {
        throw new ServiceError('not_found', 'No active household found.');
      }
      const memberId = await resolveMemberId(householdId, userId);
      await removeHouseholdMemberApi(client, householdId, memberId);
      await syncHouseholdState(householdId);
      await invalidateHouseholds(householdId);
    },

    delete: async () => {
      const householdId = useHomeKeepDataStore.getState().householdId;
      if (!householdId) {
        throw new ServiceError('not_found', 'No active household found.');
      }
      await deleteHouseholdApi(client, householdId);
      await syncHouseholdState();
      await invalidateHouseholds(householdId);
    },
  };
}
