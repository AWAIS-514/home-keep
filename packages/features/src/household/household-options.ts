import type { HouseholdMember, HouseholdRole } from '@homekeep/shared';

export const ROLE_LABELS: Readonly<Record<HouseholdRole, string>> = {
  owner: 'Owner',
  admin: 'Administrator',
  member: 'Member',
};

export type RoleChoice = HouseholdRole | 'editor';

export const ROLE_CHOICES: readonly { value: RoleChoice; label: string }[] = [
  { value: 'member', label: 'Member' },
  { value: 'editor', label: 'Member who can edit shared records' },
  { value: 'admin', label: 'Administrator' },
  { value: 'owner', label: 'Owner' },
];

export const getRoleChoice = ({ role, canEditShared }: HouseholdMember): RoleChoice =>
  role === 'member' && canEditShared ? 'editor' : role;

export const describeRole = (member: HouseholdMember): string =>
  getRoleChoice(member) === 'editor' ? 'Member, can edit' : ROLE_LABELS[member.role];

export const buildInvitationLink = (code: string, origin: string): string =>
  `${origin}/join/${encodeURIComponent(code)}`;
