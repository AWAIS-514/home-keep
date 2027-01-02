export type BackendHouseholdPermissionLevel = 'none' | 'view' | 'edit';

export interface BackendHouseholdPermissionsDto {
  appliances: BackendHouseholdPermissionLevel;
  purchases: BackendHouseholdPermissionLevel;
  documents: BackendHouseholdPermissionLevel;
  repairs: BackendHouseholdPermissionLevel;
  maintenance: BackendHouseholdPermissionLevel;
}

export interface BackendHouseholdMemberDto {
  id: string;
  householdId: string;
  userId: string | null;
  invitedEmail: string;
  role: 'owner' | 'administrator' | 'member';
  status: 'active' | 'accepted' | 'pending' | 'declined' | 'removed';
  permissions: BackendHouseholdPermissionsDto;
  inviteExpiresAt: string | null;
  invitedByUserId: string | null;
  joinedAt: string | null;
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    name: string;
    email: string;
  } | null;
}

export interface BackendHouseholdShareDto {
  id: string;
  householdId: string;
  resourceType: 'appliance' | 'purchase' | 'document' | 'reminder';
  resourceId: string;
  permission: 'view' | 'edit';
  sharedByUserId: string;
  createdAt: string;
}

export interface BackendHouseholdDto {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  members?: BackendHouseholdMemberDto[];
  shares?: BackendHouseholdShareDto[];
}

export interface BackendPendingInviteDto {
  id: string;
  householdId: string;
  role: 'owner' | 'administrator' | 'member';
  inviteExpiresAt: string | null;
  household?: { id: string; name: string } | null;
  invitedBy?: { id: string; name: string; email: string } | null;
}
