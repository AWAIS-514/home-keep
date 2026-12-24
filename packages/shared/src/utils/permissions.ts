import type { HouseholdMember, HouseholdRole, Workspace } from '../api/schemas';

/** Who made a record, and whether only that person may see it. */
export interface OwnedRecord {
  createdBy?: string;
  isPrivate?: boolean;
}

export interface HouseholdAccess {
  userId: string;
  role: HouseholdRole;
  /** Owners and administrators look after everything that is shared. */
  canManageRecords: boolean;
  /** Only the owner decides who is in the household and what they may do. */
  canManageMembers: boolean;
}

export function getHouseholdAccess(
  members: readonly HouseholdMember[],
  userId: string | undefined,
): HouseholdAccess | null {
  const member = members.find((m) => m.userId === userId && m.invitationStatus === 'accepted');
  if (!member) return null;
  return {
    userId: member.userId,
    role: member.role,
    canManageRecords: member.role !== 'member' || member.canEditShared === true,
    canManageMembers: member.role === 'owner',
  };
}

/** Everyone may change what they added; shared records also by those who manage them. */
export function canEditRecord(access: HouseholdAccess | null, record: OwnedRecord): boolean {
  if (!access) return false;
  if (record.createdBy === access.userId) return true;
  return access.canManageRecords && !record.isPrivate;
}

export const SHARED_COLLECTIONS = [
  'appliances',
  'purchases',
  'issues',
  'repairs',
  'maintenance',
  'documents',
  'activities',
] as const;

export type SharedRecords = Pick<Workspace, (typeof SHARED_COLLECTIONS)[number]>;

/**
 * Takes out the private records of the people that `isTheirs` picks, together with everything
 * that hangs on them: a repair of a private appliance would give the appliance away.
 */
export function splitPrivateRecords(
  records: SharedRecords,
  isTheirs: (userId: string | undefined) => boolean,
): { rest: SharedRecords; taken: SharedRecords } {
  const isTaken = (record: OwnedRecord) => Boolean(record.isPrivate) && isTheirs(record.createdBy);
  const idsOf = (list: readonly { id: string }[]) => new Set(list.map((record) => record.id));
  const has = (ids: Set<string>, id: string | undefined) => id !== undefined && ids.has(id);

  const appliances = idsOf(records.appliances.filter(isTaken));
  const purchases = idsOf(records.purchases.filter(isTaken));
  const isOnTakenAppliance = (record: { applianceId?: string }) =>
    has(appliances, record.applianceId);
  const repairs = idsOf(records.repairs.filter(isOnTakenAppliance));

  const rules: {
    [K in keyof SharedRecords]: (record: SharedRecords[K][number]) => boolean;
  } = {
    appliances: isTaken,
    purchases: isTaken,
    issues: isOnTakenAppliance,
    repairs: isOnTakenAppliance,
    maintenance: isOnTakenAppliance,
    documents: (d) =>
      isTaken(d) ||
      isOnTakenAppliance(d) ||
      has(purchases, d.purchaseId) ||
      has(repairs, d.repairId),
    activities: ({ targetPath }) => {
      const [, root, id] = targetPath.split('/');
      if (root === 'appliances') return has(appliances, id);
      if (root === 'purchases') return has(purchases, id);
      return root === 'repairs' && has(repairs, id);
    },
  };

  const pick = <T>(list: T[], keep: (record: T) => boolean): T[] => list.filter(keep);
  const select = (wanted: boolean): SharedRecords => ({
    appliances: pick(records.appliances, (r) => rules.appliances(r) === wanted),
    purchases: pick(records.purchases, (r) => rules.purchases(r) === wanted),
    issues: pick(records.issues, (r) => rules.issues(r) === wanted),
    repairs: pick(records.repairs, (r) => rules.repairs(r) === wanted),
    maintenance: pick(records.maintenance, (r) => rules.maintenance(r) === wanted),
    documents: pick(records.documents, (r) => rules.documents(r) === wanted),
    activities: pick(records.activities, (r) => rules.activities(r) === wanted),
  });
  return { rest: select(false), taken: select(true) };
}

export const mergeRecords = (a: SharedRecords, b: SharedRecords): SharedRecords => ({
  appliances: [...a.appliances, ...b.appliances],
  purchases: [...a.purchases, ...b.purchases],
  issues: [...a.issues, ...b.issues],
  repairs: [...a.repairs, ...b.repairs],
  maintenance: [...a.maintenance, ...b.maintenance],
  documents: [...a.documents, ...b.documents],
  activities: [...a.activities, ...b.activities],
});
