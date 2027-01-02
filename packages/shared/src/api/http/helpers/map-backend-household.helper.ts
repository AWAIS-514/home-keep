import type {
  Household,
  HouseholdMember,
  HouseholdRole,
  HouseholdSummary,
} from '../../schemas';
import type { BackendHouseholdDto, BackendHouseholdMemberDto } from '../types';

export function mapBackendHouseholdRole(
  role: BackendHouseholdMemberDto['role'],
): HouseholdRole {
  if (role === 'owner') return 'owner';
  if (role === 'administrator') return 'admin';
  return 'member';
}

export function mapBackendHouseholdMember(
  dto: BackendHouseholdMemberDto,
): HouseholdMember {
  const canEditShared =
    dto.permissions.appliances === 'edit' ||
    dto.permissions.purchases === 'edit' ||
    dto.permissions.documents === 'edit';

  return {
    userId: dto.userId ?? dto.id,
    name: dto.user?.name ?? dto.invitedEmail,
    email: dto.user?.email ?? dto.invitedEmail,
    role: mapBackendHouseholdRole(dto.role),
    invitationStatus:
      dto.status === 'active' || dto.status === 'accepted' ? 'accepted' : 'pending',
    ...(dto.role !== 'owner' ? { canEditShared } : {}),
  };
}

export function mapBackendHousehold(dto: BackendHouseholdDto): Household {
  const members = (dto.members ?? [])
    .filter(
      (m) => m.status === 'active' || m.status === 'accepted' || m.status === 'pending',
    )
    .map(mapBackendHouseholdMember);
  const owner = members.find((m) => m.role === 'owner');

  return {
    id: dto.id,
    name: dto.name,
    ownerId: owner?.userId ?? '',
    createdAt: dto.createdAt,
    members,
  };
}

export function mapBackendHouseholdSummary(
  dto: BackendHouseholdDto,
  currentUserId?: string,
): HouseholdSummary {
  const selfMember = (dto.members ?? []).find(
    (m) => m.userId === currentUserId || m.user?.id === currentUserId,
  );
  return {
    id: dto.id,
    name: dto.name,
    role: selfMember ? mapBackendHouseholdRole(selfMember.role) : 'member',
  };
}
