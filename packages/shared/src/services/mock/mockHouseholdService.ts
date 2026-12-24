import {
  householdNameSchema,
  type HouseholdInvitation,
  inviteMemberInputSchema,
  type User,
  type Workspace,
} from '../../api/schemas';
import { useHomeKeepDataStore } from '../../state';
import {
  createInvitationCode,
  getInvitationExpiry,
  getInvitedHouseholdId,
  isInvitationExpired,
  isSameText,
  makeId,
} from '../../utils';
import { ServiceError } from '../service-error';
import type { HomeKeepServices } from '../services.types';
import { requireAccess, requireUser, validate } from './serviceGuards';
import { createEmptyWorkspace, toMember, type WorkspaceStorage } from './workspaceStorage';

export function createMockHouseholdService(
  workspaces: WorkspaceStorage,
  /** Reminders depend on the household that is open. */
  onOpened: () => void,
): HomeKeepServices['household'] {
  const reopen = async (user: User, householdId?: string) => {
    await workspaces.open(user, householdId);
    onOpened();
  };

  const requireOwner = (): User => {
    if (!requireAccess().canManageMembers) {
      throw new ServiceError('forbidden', 'Only the household owner can do this.');
    }
    return requireUser();
  };

  /** Changes the open household and shows the result. */
  const change = async (user: User, patch: (current: Workspace) => Partial<Workspace>) => {
    const current = workspaces.readComplete();
    await workspaces.write({ ...current, ...patch(current) });
    await reopen(user, current.householdId);
  };

  const requireOtherMember = (user: User, userId: string) => {
    const member = useHomeKeepDataStore.getState().members.find((m) => m.userId === userId);
    if (!member) throw new ServiceError('not_found', 'Member not found.');
    if (userId === user.id) {
      throw new ServiceError('conflict', 'Make another member the owner first.');
    }
    return member;
  };

  const findInvitation = async (
    code: string,
  ): Promise<{ household: Workspace; invitation: HouseholdInvitation }> => {
    const user = requireUser();
    const household = await workspaces.readHousehold(getInvitedHouseholdId(code));
    const invitation = household?.invitations.find((i) => i.code === code);
    if (!household || !invitation || isInvitationExpired(invitation)) {
      throw new ServiceError(
        'not_found',
        'This invitation has expired or was withdrawn. Ask for a new one.',
      );
    }
    if (household.members.some((m) => m.userId === user.id)) {
      throw new ServiceError('conflict', `You are already in ${household.householdName}.`);
    }
    if (invitation.email && !isSameText(invitation.email, user.email)) {
      throw new ServiceError(
        'forbidden',
        'This invitation is for another email address. Sign in with that address, or ask for a new one.',
      );
    }
    return { household, invitation };
  };

  return {
    create: async (name) => {
      const user = requireUser();
      const householdName = validate(householdNameSchema, name);
      const created = createEmptyWorkspace(user, makeId('hh'), householdName);
      await workspaces.write(created);
      await workspaces.addMembership(user.id, created.householdId);
      await reopen(user, created.householdId);
    },
    switchTo: async (householdId) => {
      const user = requireUser();
      if (!useHomeKeepDataStore.getState().households.some((h) => h.id === householdId)) {
        throw new ServiceError('not_found', 'Household not found.');
      }
      await reopen(user, householdId);
    },
    rename: async (name) => {
      const user = requireOwner();
      const householdName = validate(householdNameSchema, name);
      await change(user, () => ({ householdName }));
    },
    invite: async (input) => {
      const user = requireOwner();
      const data = validate(inviteMemberInputSchema, input);
      const { householdId, members } = useHomeKeepDataStore.getState();
      const { email } = data;
      if (email && members.some((m) => isSameText(m.email, email))) {
        throw new ServiceError('conflict', 'This person is already in the household.');
      }
      const invitation: HouseholdInvitation = {
        ...data,
        code: createInvitationCode(householdId),
        invitedBy: user.name,
        expiresOn: getInvitationExpiry(),
      };
      await change(user, (current) => ({
        invitations: [
          invitation,
          // A new invitation for the same address replaces the old link.
          ...current.invitations.filter((i) => !email || !isSameText(i.email ?? '', email)),
        ],
      }));
      return invitation;
    },
    cancelInvitation: async (code) =>
      change(requireOwner(), (current) => ({
        invitations: current.invitations.filter((i) => i.code !== code),
      })),
    getInvitation: async (code) => {
      const { household, invitation } = await findInvitation(code);
      return {
        householdName: household.householdName,
        invitedBy: invitation.invitedBy,
        role: invitation.role,
      };
    },
    join: async (code) => {
      const user = requireUser();
      const { household, invitation } = await findInvitation(code);
      await workspaces.write({
        ...household,
        members: [...household.members, toMember(user, invitation.role)],
        // Each link works once.
        invitations: household.invitations.filter((i) => i.code !== code),
      });
      await workspaces.addMembership(user.id, household.householdId);
      await reopen(user, household.householdId);
    },
    setRole: async (userId, role) => {
      const user = requireOwner();
      requireOtherMember(user, userId);
      await change(user, ({ members }) => ({
        members: members.map((m) => {
          if (m.userId === userId) return { ...m, role, canEditShared: undefined };
          // There is one owner, so handing it over makes the old one an administrator.
          return role === 'owner' && m.userId === user.id ? { ...m, role: 'admin' } : m;
        }),
      }));
    },
    setCanEditShared: async (userId, canEditShared) => {
      const user = requireOwner();
      requireOtherMember(user, userId);
      await change(user, ({ members }) => ({
        members: members.map((m) => (m.userId === userId ? { ...m, canEditShared } : m)),
      }));
    },
    remove: async (userId) => {
      const user = requireOwner();
      const { name, email } = requireOtherMember(user, userId);
      const current = workspaces.readComplete();
      await workspaces.removeMember(current, { id: userId, name, email });
      await reopen(user, current.householdId);
    },
    leave: async () => {
      const user = requireUser();
      if (requireAccess().canManageMembers) {
        throw new ServiceError(
          'conflict',
          'You own this household. Make another member the owner first, or delete it.',
        );
      }
      await workspaces.removeMember(workspaces.readComplete(), user);
      await reopen(user);
    },
    delete: async () => {
      const user = requireOwner();
      const current = workspaces.readComplete();
      if (current.members.length > 1) {
        throw new ServiceError('conflict', 'Remove the other members first.');
      }
      await workspaces.deleteHousehold(current);
      await reopen(user);
    },
    readRecords: async (householdId) => {
      const records = await workspaces.readAsMember(householdId, requireUser().id);
      if (!records) throw new ServiceError('not_found', 'Household not found.');
      return records;
    },
  };
}
