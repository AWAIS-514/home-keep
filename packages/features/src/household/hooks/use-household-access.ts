import {
  canEditRecord,
  getHouseholdAccess,
  type OwnedRecord,
  useAuthStore,
  useHomeKeepDataStore,
} from '@homekeep/shared';

/** What the signed-in person may do. The services check the same rules again. */
export function useHouseholdAccess() {
  const userId = useAuthStore((s) => s.user?.id);
  const members = useHomeKeepDataStore((s) => s.members);
  const access = getHouseholdAccess(members, userId);

  return {
    role: access?.role,
    isOwner: access?.canManageMembers ?? false,
    /** Sharing only matters once there is somebody to share with. */
    hasOthers: members.length > 1,
    canEdit: (record: OwnedRecord): boolean => canEditRecord(access, record),
    isCreator: (record: OwnedRecord): boolean => record.createdBy === userId,
    getCreatorName: (record: OwnedRecord): string =>
      record.createdBy === userId
        ? 'you'
        : (members.find((m) => m.userId === record.createdBy)?.name ?? 'a former member'),
  };
}
