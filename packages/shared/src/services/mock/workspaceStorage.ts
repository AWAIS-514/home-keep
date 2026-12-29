import { z } from 'zod';

import {
  type Appliance,
  type HouseholdMember,
  type HouseholdSummary,
  type KnowledgeBase,
  knowledgeBaseSchema,
  notificationItemSchema,
  reminderItemSchema,
  type User,
  type Workspace,
  workspaceSchema,
} from '../../api/schemas';
import { DEMO_USERS, isDemoUser, mockHousehold } from '../../api/mockData';
import { type SessionStorageAdapter, useAppStateStore, useHomeKeepDataStore } from '../../state';
import {
  computeCoverageState,
  computeReturnWindowState,
  createInvitationCode,
  getTodayIso,
  makeId,
  mergeRecords,
  type SharedRecords,
  splitPrivateRecords,
} from '../../utils';
import { ServiceError } from '../service-error';
import type { FileStore } from '../services.types';

const PREFIX = 'homekeep.v1';
const KNOWLEDGE_KEY = `${PREFIX}.knowledge`;
const MEMBERSHIPS_KEY = `${PREFIX}.memberships`;

const personalSchema = z.object({
  reminders: z.array(reminderItemSchema),
  notifications: z.array(notificationItemSchema),
});
type Personal = z.infer<typeof personalSchema>;

const membershipSchema = z.object({ active: z.string(), householdIds: z.array(z.string()) });
const membershipsSchema = z.record(membershipSchema);
type Membership = z.infer<typeof membershipSchema>;

/** A person's first household was saved under their user id, and its files still are. */
function toSpaceId(householdId: string): string {
  if (householdId === mockHousehold.id) return mockHousehold.ownerId;
  return householdId.startsWith('hh-usr-') ? householdId.slice('hh-'.length) : householdId;
}
const getFirstHouseholdId = (userId: string): string =>
  isDemoUser(userId) ? mockHousehold.id : `hh-${userId}`;

const workspaceKey = (householdId: string): string =>
  `${PREFIX}.workspace.${toSpaceId(householdId)}`;
const personalKey = (householdId: string, userId: string): string =>
  `${PREFIX}.personal.${toSpaceId(householdId)}.${userId}`;

type StoreState = ReturnType<typeof useHomeKeepDataStore.getState>;
type Person = Pick<User, 'id' | 'name' | 'email'>;

const pickWorkspace = (s: StoreState): Workspace => ({
  householdId: s.householdId,
  householdName: s.householdName,
  members: s.members,
  invitations: s.invitations,
  appliances: s.appliances,
  purchases: s.purchases,
  issues: s.issues,
  repairs: s.repairs,
  maintenance: s.maintenance,
  documents: s.documents,
  reminders: s.reminders,
  activities: s.activities,
  notifications: s.notifications,
});

const pickPersonal = ({ reminders, notifications }: Personal): Personal => ({
  reminders,
  notifications,
});

const pickKnowledge = (s: StoreState): KnowledgeBase => ({
  errorCodes: s.errorCodes,
  feedback: s.feedback,
  codeRequests: s.codeRequests,
  auditLogs: s.auditLogs,
});

const hasChanged = <T extends object>(next: T, previous: T): boolean =>
  (Object.keys(next) as (keyof T)[]).some((key) => next[key] !== previous[key]);

// Saved states go stale as days pass, so they are worked out again.
export const refreshDeadlineStates = (appliance: Appliance): Appliance => ({
  ...appliance,
  warranty: appliance.warranty && {
    ...appliance.warranty,
    state: computeCoverageState(appliance.warranty.endDate),
  },
  returnWindow: appliance.returnWindow && {
    ...appliance.returnWindow,
    state: computeReturnWindowState(appliance.returnWindow.deadlineDate),
  },
});

export const toMember = (
  { id, name, email }: Person,
  role: HouseholdMember['role'],
): HouseholdMember => ({ userId: id, name, email, role, invitationStatus: 'accepted' });

export function createEmptyWorkspace(
  owner?: Person,
  householdId: string = '',
  householdName: string = owner ? `${owner.name}'s Household` : '',
): Workspace {
  return {
    householdId,
    householdName,
    members: owner ? [toMember(owner, 'owner')] : [],
    invitations: [],
    appliances: [],
    purchases: [],
    issues: [],
    repairs: [],
    maintenance: [],
    documents: [],
    reminders: [],
    activities: [],
    notifications: [],
  };
}

const NO_RECORDS: SharedRecords = createEmptyWorkspace();

/** Brings records from before sharing up to date: they belong to the owner. */
function upgradeWorkspace(saved: Workspace): Workspace {
  const ownerId = saved.members.find((m) => m.role === 'owner')?.userId;
  const stamp = <T extends { createdBy?: string }>(records: T[]): T[] =>
    records.map((record) => (record.createdBy ? record : { ...record, createdBy: ownerId }));
  const pending = saved.members.filter((m) => m.invitationStatus === 'pending');
  return {
    ...saved,
    members: saved.members.filter((m) => m.invitationStatus === 'accepted'),
    invitations: [
      ...saved.invitations,
      ...pending.map((m) => ({
        code: createInvitationCode(saved.householdId),
        email: m.email,
        role: m.role,
        invitedBy: saved.members.find((o) => o.role === 'owner')?.name ?? '',
        // The person was invited without a link, so a new one has to be sent anyway.
        expiresOn: getTodayIso(),
      })),
    ],
    appliances: stamp(saved.appliances).map(refreshDeadlineStates),
    purchases: stamp(saved.purchases),
    issues: stamp(saved.issues),
    repairs: stamp(saved.repairs),
    maintenance: stamp(saved.maintenance),
    documents: stamp(saved.documents),
  };
}

export interface JsonStorage {
  read: <T>(key: string, schema: z.ZodType<T, z.ZodTypeDef, unknown>) => Promise<T | null>;
  write: (key: string, value: unknown) => Promise<void>;
  remove: (key: string) => Promise<void>;
}

export function createJsonStorage(storage: SessionStorageAdapter): JsonStorage {
  const reportFailure = (): void =>
    useAppStateStore
      .getState()
      .setStorageError('Changes could not be saved in this browser and will be lost on refresh.');

  return {
    read: async (key, schema) => {
      try {
        const raw = await storage.getItem(key);
        if (!raw) return null;
        const parsed = schema.safeParse(JSON.parse(raw));
        if (parsed.success) return parsed.data;
        // Keep unreadable data aside instead of overwriting it.
        await storage.setItem(`${key}.unreadable`, raw);
        return null;
      } catch {
        return null;
      }
    },
    write: async (key, value) => {
      try {
        await storage.setItem(key, JSON.stringify(value));
        useAppStateStore.getState().setStorageError(null);
      } catch {
        reportFailure();
      }
    },
    remove: async (key) => {
      try {
        await storage.removeItem(key);
      } catch {
        reportFailure();
      }
    },
  };
}

export interface WorkspaceStorage {
  loadKnowledgeBase: () => Promise<void>;
  /** Opens a household of this person: the given one, else the one they used last. */
  open: (user: User, householdId?: string) => Promise<void>;
  close: () => void;
  /** The open household as this person may see it. */
  read: () => Workspace;
  /** The open household with the private records of others. Never hand this to a screen. */
  readComplete: () => Workspace;
  /** Any household, complete, or null when it does not exist. */
  readHousehold: (householdId: string) => Promise<Workspace | null>;
  /** Any household this person belongs to, as they may see it. */
  readAsMember: (householdId: string, userId: string) => Promise<Workspace | null>;
  write: (workspace: Workspace) => Promise<void>;
  addMembership: (userId: string, householdId: string) => Promise<void>;
  /** Takes someone out of a household. Their private records move to a household of their own. */
  removeMember: (household: Workspace, person: Person) => Promise<void>;
  deleteHousehold: (household: Workspace) => Promise<void>;
  /** Where the files of the open household are kept. */
  getFileSpace: () => string;
  /** Refuses while other people still depend on a household this person owns. */
  removeUser: (user: User) => Promise<void>;
  /** Runs after a person's records change, but not while they are being loaded. */
  onRecordsChange: (listener: () => void) => void;
}

export function createWorkspaceStorage(storage: JsonStorage, files: FileStore): WorkspaceStorage {
  const seed = useHomeKeepDataStore.getInitialState();
  let active: { userId: string; householdId: string } | null = null;
  // Private records of other members stay here, so saving cannot lose them or show them.
  let hidden: SharedRecords = NO_RECORDS;
  let hiddenInvitations: Workspace['invitations'] = [];
  let isLoading = false;
  const recordListeners: (() => void)[] = [];

  const load = (apply: () => void): void => {
    isLoading = true;
    try {
      apply();
    } finally {
      isLoading = false;
    }
  };

  const readComplete = (): Workspace => {
    const visible = pickWorkspace(useHomeKeepDataStore.getState());
    return {
      ...visible,
      ...mergeRecords(visible, hidden),
      invitations: [...visible.invitations, ...hiddenInvitations],
      reminders: [],
      notifications: [],
    };
  };

  const write = (workspace: Workspace) =>
    storage.write(workspaceKey(workspace.householdId), workspace);

  useHomeKeepDataStore.subscribe((state, previous) => {
    if (isLoading) return;
    if (active) {
      const { reminders: _r, notifications: _n, ...shared } = pickWorkspace(state);
      if (hasChanged(shared, pickWorkspace(previous))) void write(readComplete());
      if (hasChanged(pickPersonal(state), pickPersonal(previous))) {
        void storage.write(personalKey(active.householdId, active.userId), pickPersonal(state));
      }
      const recordsChanged =
        state.appliances !== previous.appliances ||
        state.purchases !== previous.purchases ||
        state.maintenance !== previous.maintenance;
      if (recordsChanged) recordListeners.forEach((listener) => listener());
    }
    if (hasChanged(pickKnowledge(state), pickKnowledge(previous))) {
      void storage.write(KNOWLEDGE_KEY, pickKnowledge(state));
    }
  });

  const readMemberships = async () =>
    (await storage.read(MEMBERSHIPS_KEY, membershipsSchema)) ?? {};

  const readMembership = async (userId: string): Promise<Membership> => {
    const first = getFirstHouseholdId(userId);
    return (await readMemberships())[userId] ?? { active: first, householdIds: [first] };
  };

  const writeMembership = async (userId: string, membership: Membership | null) => {
    const { [userId]: _previous, ...others } = await readMemberships();
    await storage.write(MEMBERSHIPS_KEY, membership ? { ...others, [userId]: membership } : others);
  };

  const builtInDemoWorkspace = (): Workspace => upgradeWorkspace(pickWorkspace(seed));

  const readHousehold = async (householdId: string): Promise<Workspace | null> => {
    const saved = await storage.read(workspaceKey(householdId), workspaceSchema);
    if (saved) {
      const workspace = upgradeWorkspace(saved);
      // Older sessions or clears can leave an empty saved copy; restore the built-in demo.
      if (
        householdId === mockHousehold.id &&
        workspace.appliances.length === 0 &&
        workspace.purchases.length === 0 &&
        workspace.maintenance.length === 0
      ) {
        return builtInDemoWorkspace();
      }
      return workspace;
    }
    return householdId === mockHousehold.id ? builtInDemoWorkspace() : null;
  };

  const isMemberOf = (workspace: Workspace, userId: string): boolean =>
    workspace.members.some((m) => m.userId === userId);

  /** The households this person really belongs to; a removed member loses access here. */
  const readOwnHouseholds = async (user: Person): Promise<Workspace[]> => {
    const { householdIds } = await readMembership(user.id);
    const found: Workspace[] = [];
    for (const id of householdIds) {
      const workspace =
        (await readHousehold(id)) ??
        // New accounts have nothing saved until they add something.
        (id === getFirstHouseholdId(user.id) ? createEmptyWorkspace(user, id) : null);
      if (workspace && isMemberOf(workspace, user.id)) found.push(workspace);
    }
    return found;
  };

  const createOwnHousehold = async (user: Person): Promise<Workspace> => {
    const created = createEmptyWorkspace(user, makeId('hh'));
    await write(created);
    return created;
  };

  const addMembership = async (userId: string, householdId: string) => {
    const { householdIds } = await readMembership(userId);
    await writeMembership(userId, {
      active: householdId,
      householdIds: [...new Set([...householdIds, householdId])],
    });
  };

  const splitFor = (workspace: Workspace, userId: string) => {
    const { rest, taken } = splitPrivateRecords(workspace, (creator) => creator !== userId);
    const isOwner = workspace.members.some((m) => m.userId === userId && m.role === 'owner');
    return {
      // An invitation link lets people in, so only the owner gets to see it.
      visible: { ...workspace, ...rest, invitations: isOwner ? workspace.invitations : [] },
      hidden: taken,
      hiddenInvitations: isOwner ? [] : workspace.invitations,
    };
  };

  const moveFiles = async (from: string, to: string, records: SharedRecords) => {
    const fileIds = [
      ...records.documents.map((d) => d.fileId),
      ...records.appliances.map((a) => a.imageFileId),
    ].filter((id): id is string => Boolean(id));
    for (const fileId of fileIds) {
      const file = await files.get(from, fileId);
      if (!file) continue;
      await files.put(to, fileId, file);
      await files.remove(from, fileId);
    }
  };

  /** Links to things that stay behind are dropped. */
  const relocate = (records: SharedRecords, householdId: string): SharedRecords => {
    const applianceIds = new Set(records.appliances.map((a) => a.id));
    const purchaseIds = new Set(records.purchases.map((p) => p.id));
    const repairIds = new Set(records.repairs.map((r) => r.id));
    const keep = (ids: Set<string>, id?: string) => (id && ids.has(id) ? id : undefined);
    return {
      ...records,
      appliances: records.appliances.map((a) => ({ ...a, householdId })),
      purchases: records.purchases.map((p) => ({
        ...p,
        householdId,
        linkedApplianceIds: p.linkedApplianceIds.filter((id) => applianceIds.has(id)),
        items: p.items?.map((i) => ({ ...i, applianceId: keep(applianceIds, i.applianceId) })),
      })),
      documents: records.documents.map((d) => ({
        ...d,
        applianceId: keep(applianceIds, d.applianceId),
        purchaseId: keep(purchaseIds, d.purchaseId),
        repairId: keep(repairIds, d.repairId),
      })),
    };
  };

  const deleteHousehold = async (household: Workspace) => {
    for (const { userId } of household.members) {
      await storage.remove(personalKey(household.householdId, userId));
    }
    await files.clear(toSpaceId(household.householdId));
    await storage.remove(workspaceKey(household.householdId));
  };

  const forgetHousehold = async (userId: string, householdId: string) => {
    const { householdIds } = await readMembership(userId);
    const remaining = householdIds.filter((id) => id !== householdId);
    await writeMembership(userId, { active: remaining[0] ?? '', householdIds: remaining });
    await storage.remove(personalKey(householdId, userId));
  };

  return {
    loadKnowledgeBase: async () => {
      const saved = await storage.read(KNOWLEDGE_KEY, knowledgeBaseSchema);
      if (!saved) return;
      // Built-in entries come from this version of the app, never from an older saved copy.
      const builtInIds = new Set(seed.errorCodes.map((e) => e.id));
      const published = saved.errorCodes.filter((e) => !builtInIds.has(e.id));
      load(() =>
        useHomeKeepDataStore
          .getState()
          .replaceKnowledgeBase({ ...saved, errorCodes: [...published, ...seed.errorCodes] }),
      );
    },

    open: async (user, householdId) => {
      const membership = await readMembership(user.id);
      let own = await readOwnHouseholds(user);
      if (own.length === 0) own = [await createOwnHousehold(user)];
      const wanted = householdId ?? membership.active;
      const complete = own.find((w) => w.householdId === wanted) ?? own[0]!;

      const next: Membership = {
        active: complete.householdId,
        householdIds: own.map((w) => w.householdId),
      };
      // Other tabs reload when storage changes, so nothing is written without a reason.
      if (JSON.stringify(next) !== JSON.stringify(membership)) {
        await writeMembership(user.id, next);
      }

      const split = splitFor(complete, user.id);
      const key = personalKey(complete.householdId, user.id);
      const isOwner = complete.members.some((m) => m.userId === user.id && m.role === 'owner');
      let personal = await storage.read(key, personalSchema);
      if (!personal) {
        // Before sharing, the owner's reminders were saved with the household.
        personal = isOwner ? pickPersonal(complete) : { reminders: [], notifications: [] };
        if (personal.reminders.length + personal.notifications.length > 0) {
          await storage.write(key, personal);
        }
      }

      active = { userId: user.id, householdId: complete.householdId };
      hidden = split.hidden;
      hiddenInvitations = split.hiddenInvitations;
      const households: HouseholdSummary[] = own.map((w) => ({
        id: w.householdId,
        name: w.householdName,
        role: w.members.find((m) => m.userId === user.id)?.role ?? 'member',
      }));
      load(() =>
        useHomeKeepDataStore.setState({
          ...split.visible,
          ...personal,
          members: complete.members.map((m) =>
            m.userId === user.id ? { ...m, name: user.name, email: user.email } : m,
          ),
          households,
        }),
      );
    },

    close: () => {
      active = null;
      hidden = NO_RECORDS;
      hiddenInvitations = [];
      load(() => useHomeKeepDataStore.setState({ ...createEmptyWorkspace(), households: [] }));
    },

    read: () => pickWorkspace(useHomeKeepDataStore.getState()),
    readComplete,
    readHousehold,
    readAsMember: async (householdId, userId) => {
      const workspace = await readHousehold(householdId);
      if (!workspace || !isMemberOf(workspace, userId)) return null;
      return splitFor(workspace, userId).visible;
    },
    write,
    addMembership,

    removeMember: async (household, person) => {
      const { rest, taken } = splitPrivateRecords(household, (creator) => creator === person.id);
      if (taken.appliances.length + taken.purchases.length + taken.documents.length > 0) {
        const others = (await readOwnHouseholds(person)).filter(
          (w) => w.householdId !== household.householdId,
        );
        const isOwn = (w: Workspace) =>
          w.members.some((m) => m.userId === person.id && m.role === 'owner');
        const target = others.find(isOwn) ?? (await createOwnHousehold(person));
        await moveFiles(toSpaceId(household.householdId), toSpaceId(target.householdId), taken);
        await write({ ...target, ...mergeRecords(target, relocate(taken, target.householdId)) });
        await addMembership(person.id, target.householdId);
      }
      const ownerId = household.members.find((m) => m.role === 'owner')?.userId;
      const handOver = <T extends { createdBy?: string }>(records: T[]): T[] =>
        records.map((r) => (r.createdBy === person.id ? { ...r, createdBy: ownerId } : r));
      await write({
        ...household,
        ...rest,
        // What was shared stays, and the owner looks after it from now on.
        appliances: handOver(rest.appliances),
        purchases: handOver(rest.purchases),
        issues: handOver(rest.issues),
        repairs: handOver(rest.repairs),
        maintenance: handOver(rest.maintenance),
        documents: handOver(rest.documents),
        members: household.members.filter((m) => m.userId !== person.id),
      });
      await forgetHousehold(person.id, household.householdId);
    },

    deleteHousehold: async (household) => {
      for (const { userId } of household.members) {
        await forgetHousehold(userId, household.householdId);
      }
      await deleteHousehold(household);
    },

    getFileSpace: () => toSpaceId(active?.householdId ?? ''),

    removeUser: async (user) => {
      if (isDemoUser(user.id)) {
        // Resetting the demo puts all of its sample people back.
        for (const demo of DEMO_USERS) {
          for (const household of await readOwnHouseholds(demo)) {
            const owner = household.members.find((m) => m.role === 'owner');
            if (owner && isDemoUser(owner.userId)) await deleteHousehold(household);
          }
          await writeMembership(demo.id, null);
        }
        return;
      }
      const households = await readOwnHouseholds(user);
      const isOwner = (w: Workspace) =>
        w.members.some((m) => m.userId === user.id && m.role === 'owner');
      const blocking = households.find((w) => isOwner(w) && w.members.length > 1);
      if (blocking) {
        throw new ServiceError(
          'conflict',
          `Other people use ${blocking.householdName}. Make one of them the owner, or remove them first.`,
        );
      }
      for (const household of households) {
        if (isOwner(household)) {
          await deleteHousehold(household);
          continue;
        }
        const { rest, taken } = splitPrivateRecords(household, (creator) => creator === user.id);
        for (const fileId of [
          ...taken.documents.map((d) => d.fileId),
          ...taken.appliances.map((a) => a.imageFileId),
        ]) {
          if (fileId) await files.remove(toSpaceId(household.householdId), fileId);
        }
        await write({
          ...household,
          ...rest,
          members: household.members.filter((m) => m.userId !== user.id),
        });
        await storage.remove(personalKey(household.householdId, user.id));
      }
      await writeMembership(user.id, null);
    },

    onRecordsChange: (listener) => void recordListeners.push(listener),
  };
}
