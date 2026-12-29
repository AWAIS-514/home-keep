import {
  applianceInputSchema,
  codeRequestInputSchema,
  completeTaskInputSchema,
  documentUploadInputSchema,
  feedbackInputSchema,
  issueInputSchema,
  maintenanceInputSchema,
  manualLinkInputSchema,
  publishErrorCodeInputSchema,
  purchaseInputSchema,
  reminderInputSchema,
  repairInputSchema,
  rescheduleDateSchema,
  returnWindowInputSchema,
  skipTaskInputSchema,
  type Issue,
  type MaintenanceTask,
  type NotificationItem,
  type Purchase,
  type PurchaseInput,
  type Repair,
  warrantyInputSchema,
} from '../../api/schemas';
import { type SessionStorageAdapter, useAuthStore, useHomeKeepDataStore } from '../../state';
import {
  calculatePurchaseTotal,
  calculateRepairTotal,
  checkUpload,
  computeCoverageState,
  computeReturnWindowState,
  describePurchaseItems,
  getDeadlines,
  getDueReminders,
  getNextDueDate,
  getRepairTitle,
  getTodayIso,
  isAutomaticReminder,
  isOpenTask,
  isSameCode,
  isSameText,
  makeId,
  type OwnedRecord,
  reconcileReminders,
  canEditRecord,
  splitPrivateRecords,
  toNotification,
} from '../../utils';
import { ServiceError } from '../service-error';
import type {
  FileStore,
  FileUpload,
  HomeKeepServices,
  PasswordHasher,
  SharableKind,
  StoredFile,
} from '../services.types';
import { createMockAuthService } from './mockAuthService';
import { createMockHouseholdService } from './mockHouseholdService';
import { requireAccess, requireEditable, requireUser, validate } from './serviceGuards';
import {
  createJsonStorage,
  createWorkspaceStorage,
  refreshDeadlineStates,
} from './workspaceStorage';

const MAX_NOTIFICATIONS = 100;

const store = () => useHomeKeepDataStore.getState();

function requireRecord<T>(records: T[], matches: (record: T) => boolean, label: string): T {
  requireUser();
  const record = records.find(matches);
  if (!record) throw new ServiceError('not_found', `${label} not found.`);
  return record;
}

const requireAppliance = (id: string) =>
  requireRecord(store().appliances, (a) => a.id === id, 'Appliance');

const requirePurchase = (id: string) =>
  requireRecord(store().purchases, (p) => p.id === id, 'Purchase');

const requireDocument = (id: string) =>
  requireRecord(store().documents, (d) => d.id === id, 'Document');

const requireIssue = (id: string) => requireRecord(store().issues, (i) => i.id === id, 'Issue');

const requireRepair = (id: string) => requireRecord(store().repairs, (r) => r.id === id, 'Repair');

const requireTask = (id: string) =>
  requireRecord(store().maintenance, (m) => m.id === id, 'Maintenance task');

function requireOpenTask(id: string): MaintenanceTask {
  const task = requireEditable(requireTask(id));
  if (!isOpenTask(task)) {
    throw new ServiceError('conflict', 'This task is already finished. Reopen it first.');
  }
  return task;
}

const patchIssue = (id: string, patch: Partial<Issue>) =>
  store().updateWorkspace({
    issues: store().issues.map((i) => (i.id === id ? { ...i, ...patch } : i)),
  });

const patchTask = (id: string, patch: Partial<MaintenanceTask>) =>
  store().updateWorkspace({
    maintenance: store().maintenance.map((m) => (m.id === id ? { ...m, ...patch } : m)),
  });

const getResolvedDate = (status: Issue['status'], known?: string): string | undefined =>
  status === 'resolved' ? (known ?? getTodayIso()) : undefined;

function logActivity(label: string, targetPath: string): void {
  store().updateWorkspace({
    activities: [
      { id: makeId('act'), label, targetPath, timestamp: getTodayIso() },
      ...store().activities,
    ],
  });
}

function toRepair(input: unknown): Omit<Repair, 'id'> {
  const data = validate(repairInputSchema, input);
  requireAppliance(data.applianceId);
  if (data.issueId && requireIssue(data.issueId).applianceId !== data.applianceId) {
    throw new ServiceError('invalid_input', 'The linked issue belongs to another appliance.');
  }
  return { ...data, totalCost: calculateRepairTotal(data) };
}

function solveLinkedIssue({ status, issueId, diagnosis }: Repair): void {
  const issue = store().issues.find((i) => i.id === issueId);
  if (status !== 'repaired' || !issue || issue.status === 'resolved') return;
  // Logging a repair must not change an issue this person may only look at.
  if (!canEditRecord(requireAccess(), issue)) return;
  patchIssue(issue.id, {
    status: 'resolved',
    resolvedDate: getTodayIso(),
    outcome: issue.outcome ?? diagnosis,
  });
}

function toTaskDetails(input: unknown) {
  const data = validate(maintenanceInputSchema, input);
  return { ...data, applianceName: requireAppliance(data.applianceId).name };
}

function finishTask(finished: MaintenanceTask, nextDueDate: string | undefined): void {
  const next: MaintenanceTask | undefined =
    finished.repeatIntervalDays && nextDueDate
      ? {
          ...finished,
          id: makeId('mnt'),
          status: 'upcoming',
          dueDate: nextDueDate,
          finishedDate: undefined,
          actualCost: undefined,
          notes: undefined,
          nextTaskId: undefined,
        }
      : undefined;
  store().updateWorkspace({
    maintenance: [
      ...(next ? [next] : []),
      ...store().maintenance.map((m) =>
        m.id === finished.id ? { ...finished, nextTaskId: next?.id } : m,
      ),
    ],
  });
}

const findPurchaseOf = (applianceId: string) =>
  store().purchases.find((p) => !p.archived && p.linkedApplianceIds.includes(applianceId));

function deliver(items: NotificationItem[]): void {
  const known = new Set(store().notifications.map((n) => n.id));
  const fresh = items.filter((item) => !known.has(item.id));
  if (fresh.length === 0) return;
  store().updateWorkspace({
    notifications: [...fresh, ...store().notifications].slice(0, MAX_NOTIFICATIONS),
  });
}

// Stands in for the backend job that would send reminders while nobody has the app open.
function refreshReminders(): void {
  const { user } = useAuthStore.getState();
  if (!user) return;

  const { appliances } = store();
  const current = appliances.map(refreshDeadlineStates);
  const isNewDay = current.some(
    (a, i) =>
      a.warranty?.state !== appliances[i]?.warranty?.state ||
      a.returnWindow?.state !== appliances[i]?.returnWindow?.state,
  );
  if (isNewDay) store().updateWorkspace({ appliances: current });

  const deadlines = getDeadlines(store());
  const reminders = reconcileReminders(store().reminders, deadlines, user.reminderLeadDays);
  const due = getDueReminders(reminders, user);
  const dueIds = new Set(due.map((r) => r.id));
  // Two reminders for one deadline that come due together give one notification.
  const byDeadline = new Map(due.map((r) => [`${r.recordType} ${r.title} ${r.targetDate}`, r]));
  deliver([...byDeadline.values()].map((reminder) => toNotification(reminder, deadlines)));

  const next = reminders.map((r) => (dueIds.has(r.id) ? { ...r, sent: true } : r));
  const previous = store().reminders;
  if (next.length !== previous.length || next.some((r, i) => r !== previous[i])) {
    store().updateWorkspace({ reminders: next });
  }
}

// A return deadline belongs to the purchase; every appliance bought in it shows the same one.
function syncReturnWindow(purchaseId: string): void {
  const purchase = requirePurchase(purchaseId);
  store().appliances.forEach((appliance) => {
    if (purchase.returnDeadline && purchase.linkedApplianceIds.includes(appliance.id)) {
      store().upsertReturnWindow(appliance.id, {
        purchaseId,
        deadlineDate: purchase.returnDeadline,
        sellerPolicyNote: purchase.returnPolicyNote,
        state: computeReturnWindowState(purchase.returnDeadline),
      });
    } else if (appliance.returnWindow?.purchaseId === purchaseId) {
      store().updateAppliance(appliance.id, { returnWindow: undefined });
    }
  });
}

function toPurchaseRecord(input: PurchaseInput, existing?: Purchase) {
  const { isPrivate = existing?.isPrivate, ...data } = validate(purchaseInputSchema, input);
  data.items.forEach(({ applianceId }) => {
    // A link that is already there may lead to an appliance this person cannot see.
    if (!applianceId || existing?.linkedApplianceIds.includes(applianceId)) return;
    requireEditable(requireAppliance(applianceId));
  });

  const items = data.items.map(({ newAppliance, ...item }) => {
    const created = newAppliance
      ? store().addAppliance({
          ...newAppliance,
          householdId: store().householdId,
          createdBy: requireUser().id,
          isPrivate,
          name: item.name,
          brand: item.brand,
          model: item.model ?? '',
          status: 'active',
          purchaseDate: data.purchaseDate,
          purchasePrice: item.unitPrice,
          currency: data.currency,
        })
      : undefined;
    return {
      ...item,
      id: item.id ?? makeId('item'),
      applianceId: created?.id ?? item.applianceId,
    };
  });
  const [first] = items;

  // Every optional field is listed, so an edit can also empty it.
  return {
    seller: data.seller,
    purchaseDate: data.purchaseDate,
    currency: data.currency,
    orderReference: data.orderReference,
    paymentNote: data.paymentNote,
    items,
    extraCharges: data.extraCharges,
    discount: data.discount,
    returnDeadline: data.returnDeadline,
    returnPolicyNote: data.returnPolicyNote,
    productName: describePurchaseItems(items),
    brand: first?.brand ?? '',
    model: first?.model,
    price: calculatePurchaseTotal(data),
    linkedApplianceIds: items.flatMap((item) => item.applianceId ?? []),
  };
}

/** Stand-in for the backend: applies the same rules and saves to the storage it is given. */
export function createMockServices(
  adapter: SessionStorageAdapter,
  hasher: PasswordHasher,
  files: FileStore,
): HomeKeepServices {
  const storage = createJsonStorage(adapter);
  const workspaces = createWorkspaceStorage(storage, files);

  workspaces.onRecordsChange(refreshReminders);
  // Covers signing in and changed notification settings.
  useAuthStore.subscribe((state, previous) => {
    if (state.user !== previous.user) refreshReminders();
  });

  const storeFile = async (upload: FileUpload, imagesOnly: boolean = false) => {
    requireUser();
    const checked = checkUpload(upload.name, upload.content);
    if ('error' in checked) throw new ServiceError('invalid_input', checked.error);
    if (imagesOnly && checked.mimeType === 'application/pdf') {
      throw new ServiceError('invalid_input', 'Choose a JPG or PNG photo.');
    }
    const fileId = makeId('file');
    try {
      await files.put(workspaces.getFileSpace(), fileId, {
        content: upload.content,
        mimeType: checked.mimeType,
      });
    } catch {
      throw new ServiceError(
        'storage',
        'The file could not be saved. This browser may be out of space.',
      );
    }
    return { fileId, mimeType: checked.mimeType };
  };

  const readFile = async (fileId: string | undefined): Promise<StoredFile> => {
    requireUser();
    const file = fileId
      ? await files.get(workspaces.getFileSpace(), fileId).catch(() => null)
      : null;
    if (!file) throw new ServiceError('not_found', 'This file is not available on this device.');
    return file;
  };

  // The record is already gone, so a leftover file must not turn success into an error.
  const discardFile = async (fileId: string | undefined): Promise<void> => {
    if (fileId) await files.remove(workspaces.getFileSpace(), fileId).catch(() => undefined);
  };

  return {
    auth: createMockAuthService(storage, workspaces, hasher),

    appliances: {
      create: async (input) => {
        requireUser();
        const data = validate(applianceInputSchema, input);
        return store().addAppliance({
          ...data,
          createdBy: requireUser().id,
          householdId: store().householdId,
        });
      },
      update: async (id, patch) => {
        requireEditable(requireAppliance(id));
        // Sharing has its own rule: only the person who added a record may change it.
        const { isPrivate: _ignored, ...data } = validate(applianceInputSchema.partial(), patch);
        store().updateAppliance(id, data);
        // Tasks keep a copy of the name for the mobile lists and for reminders.
        const { name } = requireAppliance(id);
        const { maintenance } = store();
        if (maintenance.some((m) => m.applianceId === id && m.applianceName !== name)) {
          store().updateWorkspace({
            maintenance: maintenance.map((m) =>
              m.applianceId === id ? { ...m, applianceName: name } : m,
            ),
          });
        }
      },
      setStatus: async (id, status) => {
        requireEditable(requireAppliance(id));
        store().updateApplianceStatus(id, status);
      },
      saveWarranty: async (id, input) => {
        requireEditable(requireAppliance(id));
        const data = validate(warrantyInputSchema, input);
        store().upsertWarranty(id, { ...data, state: computeCoverageState(data.endDate) });
      },
      removeWarranty: async (id) => {
        requireEditable(requireAppliance(id));
        store().updateAppliance(id, { warranty: undefined });
      },
      saveReturnWindow: async (id, input) => {
        requireEditable(requireAppliance(id));
        const { deadlineDate, sellerPolicyNote } = validate(returnWindowInputSchema, input);
        const purchase = findPurchaseOf(id);
        if (purchase) requireEditable(purchase);
        if (!purchase) {
          store().upsertReturnWindow(id, {
            purchaseId: '',
            deadlineDate,
            sellerPolicyNote,
            state: computeReturnWindowState(deadlineDate),
          });
          return;
        }
        if (deadlineDate < purchase.purchaseDate) {
          throw new ServiceError(
            'invalid_input',
            'Return deadline cannot be before the purchase date',
          );
        }
        store().updatePurchase(purchase.id, {
          returnDeadline: deadlineDate,
          returnPolicyNote: sellerPolicyNote,
        });
        syncReturnWindow(purchase.id);
      },
      removeReturnWindow: async (id) => {
        requireEditable(requireAppliance(id));
        const purchase = findPurchaseOf(id);
        if (purchase) requireEditable(purchase);
        if (purchase) {
          store().updatePurchase(purchase.id, {
            returnDeadline: undefined,
            returnPolicyNote: undefined,
          });
          syncReturnWindow(purchase.id);
        }
        store().updateAppliance(id, { returnWindow: undefined });
      },
      setImage: async (id, file) => {
        const previousFileId = requireEditable(requireAppliance(id)).imageFileId;
        const stored = file ? await storeFile(file, true) : undefined;
        store().updateAppliance(id, { imageFileId: stored?.fileId, imageUrl: undefined });
        await discardFile(previousFileId);
      },
      openImage: async (id) => readFile(requireAppliance(id).imageFileId),
    },

    purchases: {
      create: async (input) => {
        requireUser();
        const created = store().addPurchase({
          ...toPurchaseRecord(input),
          isPrivate: input.isPrivate || undefined,
          createdBy: requireUser().id,
          householdId: store().householdId,
          archived: false,
        });
        syncReturnWindow(created.id);
        return created;
      },
      update: async (id, input) => {
        const existing = requireEditable(requirePurchase(id));
        store().updatePurchase(id, toPurchaseRecord(input, existing));
        syncReturnWindow(id);
      },
      archive: async (id) => {
        requireEditable(requirePurchase(id));
        store().archivePurchase(id);
      },
      restore: async (id) => {
        requireEditable(requirePurchase(id));
        store().updatePurchase(id, { archived: false });
      },
    },

    reminders: {
      create: async (input) => {
        requireUser();
        const data = validate(reminderInputSchema, input);
        const deadline = getDeadlines(store()).find(
          (d) =>
            d.recordType === data.recordType && d.applianceIds.includes(data.applianceId ?? ''),
        );
        if (!deadline) {
          throw new ServiceError('invalid_input', 'Record that deadline first.');
        }
        const isDuplicate = store().reminders.some(
          (r) =>
            !r.isOff &&
            r.recordType === data.recordType &&
            r.leadDays === data.leadDays &&
            r.channel === data.channel &&
            deadline.applianceIds.includes(r.applianceId ?? ''),
        );
        if (isDuplicate) throw new ServiceError('invalid_input', 'You already have this reminder.');
        const created = store().addReminder({
          ...data,
          title: deadline.title,
          targetDate: deadline.date,
        });
        refreshReminders();
        return created;
      },
      remove: async (id) => {
        const reminder = requireRecord(store().reminders, (r) => r.id === id, 'Reminder');
        const { reminders } = store();
        store().updateWorkspace({
          reminders: isAutomaticReminder(reminder)
            ? reminders.map((r) => (r.id === id ? { ...r, isOff: true } : r))
            : reminders.filter((r) => r.id !== id),
        });
      },
      sendTest: async () => {
        requireUser();
        deliver([
          {
            id: makeId('ntf-test'),
            title: 'Test reminder',
            body: 'This is a test. Your real reminders will appear here like this one.',
            targetPath: '/warranties',
            createdAt: new Date().toISOString(),
            read: false,
          },
        ]);
      },
      refresh: async () => refreshReminders(),
    },

    notifications: {
      markRead: async (id) => {
        requireRecord(store().notifications, (n) => n.id === id, 'Notification');
        store().updateWorkspace({
          notifications: store().notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
        });
      },
      markAllRead: async () => {
        requireUser();
        store().updateWorkspace({
          notifications: store().notifications.map((n) => ({ ...n, read: true })),
        });
      },
      remove: async (id) => {
        requireRecord(store().notifications, (n) => n.id === id, 'Notification');
        store().updateWorkspace({
          notifications: store().notifications.filter((n) => n.id !== id),
        });
      },
    },

    issues: {
      create: async (input) => {
        requireUser();
        const data = validate(issueInputSchema, input);
        if (data.applianceId) requireAppliance(data.applianceId);
        store().addIssue({
          ...data,
          createdBy: requireUser().id,
          resolvedDate: getResolvedDate(data.status),
        });
      },
      update: async (id, input) => {
        const issue = requireEditable(requireIssue(id));
        const data = validate(issueInputSchema, input);
        if (data.applianceId) requireAppliance(data.applianceId);
        patchIssue(id, {
          ...data,
          resolvedDate: getResolvedDate(data.status, issue.resolvedDate),
        });
      },
      toggleResolved: async (id) => {
        const status =
          requireEditable(requireIssue(id)).status === 'resolved' ? 'open' : 'resolved';
        patchIssue(id, { status, resolvedDate: getResolvedDate(status) });
      },
      remove: async (id) => {
        requireEditable(requireIssue(id));
        const { issues, repairs } = store();
        store().updateWorkspace({
          issues: issues.filter((i) => i.id !== id),
          repairs: repairs.map((r) => (r.issueId === id ? { ...r, issueId: undefined } : r)),
        });
      },
    },

    repairs: {
      create: async (input) => {
        requireUser();
        const created: Repair = {
          ...toRepair(input),
          id: makeId('rep'),
          createdBy: requireUser().id,
        };
        store().updateWorkspace({ repairs: [created, ...store().repairs] });
        logActivity(`Saved repair: ${getRepairTitle(created)}`, `/repairs/${created.id}`);
        solveLinkedIssue(created);
        return created;
      },
      update: async (id, input) => {
        const { createdBy } = requireEditable(requireRepair(id));
        const updated: Repair = { ...toRepair(input), id, createdBy };
        const { repairs, documents } = store();
        store().updateWorkspace({
          repairs: repairs.map((r) => (r.id === id ? updated : r)),
          // Invoices follow the repair when it is moved to another appliance.
          documents: documents.map((d) =>
            d.repairId === id ? { ...d, applianceId: updated.applianceId } : d,
          ),
        });
        solveLinkedIssue(updated);
      },
      remove: async (id) => {
        requireEditable(requireRepair(id));
        const { repairs, documents } = store();
        store().updateWorkspace({
          repairs: repairs.filter((r) => r.id !== id),
          documents: documents.map((d) => (d.repairId === id ? { ...d, repairId: undefined } : d)),
        });
      },
    },

    maintenance: {
      create: async (input) => {
        requireUser();
        store().addMaintenanceTask({
          ...toTaskDetails(input),
          createdBy: requireUser().id,
          status: 'upcoming',
        });
      },
      update: async (id, input) => {
        requireOpenTask(id);
        patchTask(id, toTaskDetails(input));
      },
      complete: async (id, input) => {
        const task = requireOpenTask(id);
        const { date, cost, notes, nextDueDate } = validate(completeTaskInputSchema, input);
        finishTask(
          { ...task, status: 'completed', finishedDate: date, actualCost: cost, notes },
          nextDueDate ?? getNextDueDate(task, { status: 'completed', date }),
        );
        logActivity(
          `Completed: ${task.title} (${task.applianceName})`,
          `/appliances/${task.applianceId}`,
        );
      },
      skip: async (id, input) => {
        const task = requireOpenTask(id);
        const { notes, nextDueDate } = validate(skipTaskInputSchema, input);
        finishTask(
          { ...task, status: 'skipped', finishedDate: getTodayIso(), notes },
          nextDueDate ?? getNextDueDate(task, { status: 'skipped' }),
        );
      },
      reschedule: async (id, dueDate) => {
        requireOpenTask(id);
        patchTask(id, { dueDate: validate(rescheduleDateSchema, dueDate), status: 'rescheduled' });
      },
      reopen: async (id) => {
        const task = requireEditable(requireTask(id));
        if (isOpenTask(task)) return;
        const next = store().maintenance.find((m) => m.id === task.nextTaskId);
        if (next && !isOpenTask(next)) {
          throw new ServiceError(
            'conflict',
            'A later round is already finished, so this one cannot be reopened.',
          );
        }
        store().updateWorkspace({
          maintenance: store()
            .maintenance.filter((m) => m.id !== next?.id)
            .map((m) =>
              m.id === id
                ? {
                    ...m,
                    status: 'upcoming',
                    finishedDate: undefined,
                    actualCost: undefined,
                    nextTaskId: undefined,
                  }
                : m,
            ),
        });
      },
      remove: async (id) => {
        requireEditable(requireTask(id));
        store().updateWorkspace({ maintenance: store().maintenance.filter((m) => m.id !== id) });
      },
    },

    documents: {
      upload: async (input, file) => {
        requireUser();
        const data = validate(documentUploadInputSchema, input);
        if (data.repairId) data.applianceId = requireRepair(data.repairId).applianceId;
        if (data.applianceId) requireAppliance(data.applianceId);
        if (data.purchaseId) requirePurchase(data.purchaseId);
        const { fileId, mimeType } = await storeFile(file);
        return store().addDocument({
          ...data,
          createdBy: requireUser().id,
          isPublicManualLink: false,
          url: '',
          fileId,
          mimeType,
          fileName: file.name,
          sizeBytes: file.content.byteLength,
          uploadedAt: getTodayIso(),
        });
      },
      addManualLink: async (input) => {
        requireUser();
        const data = validate(manualLinkInputSchema, input);
        if (data.applianceId) requireAppliance(data.applianceId);
        store().addDocument({
          ...data,
          type: 'manual',
          createdBy: requireUser().id,
          isPublicManualLink: true,
          uploadedAt: getTodayIso(),
        });
      },
      open: async (id) => readFile(requireDocument(id).fileId),
      remove: async (id) => {
        const { fileId } = requireEditable(requireDocument(id));
        store().deleteDocument(id);
        await discardFile(fileId);
      },
    },

    household: createMockHouseholdService(workspaces, refreshReminders),

    sharing: {
      setPrivate: async (kind, id, isPrivate) => {
        const user = requireUser();
        const find: Record<SharableKind, () => OwnedRecord> = {
          appliances: () => requireAppliance(id),
          purchases: () => requirePurchase(id),
          documents: () => requireDocument(id),
        };
        if (find[kind]().createdBy !== user.id) {
          throw new ServiceError('forbidden', 'Only the person who added this can change that.');
        }
        const update = <T extends { id: string }>(records: T[]): T[] =>
          records.map((record) => (record.id === id ? { ...record, isPrivate } : record));
        const next = {
          appliances: store().appliances,
          purchases: store().purchases,
          documents: store().documents,
        };
        if (kind === 'appliances') next.appliances = update(next.appliances);
        if (kind === 'purchases') next.purchases = update(next.purchases);
        if (kind === 'documents') next.documents = update(next.documents);

        if (isPrivate) {
          // Hiding it would also take away what other people added to it.
          const { taken } = splitPrivateRecords(
            { ...store(), ...next },
            (creator) => creator === user.id,
          );
          const others = [
            ...taken.repairs,
            ...taken.issues,
            ...taken.maintenance,
            ...taken.documents,
          ].some((record) => record.createdBy !== user.id);
          if (others) {
            throw new ServiceError(
              'conflict',
              'Other members have added records to this, so it has to stay shared.',
            );
          }
        }
        store().updateWorkspace(next);
      },
    },

    decoder: {
      submitFeedback: async (input) => {
        const data = validate(feedbackInputSchema, input);
        store().submitDecoderFeedback(data.errorCodeId, data.helpful, data.note, data.reason);
      },
      requestCode: async (input) => {
        const data = validate(codeRequestInputSchema, input);
        const isKnown = store().codeRequests.some(
          (r) => isSameText(r.brand, data.brand) && isSameCode(r.code, data.code),
        );
        if (!isKnown) store().requestErrorCode(data);
      },
      publish: async (input) => {
        if (requireUser().platformRole === 'user') {
          throw new ServiceError('forbidden', 'Only editors and administrators can publish codes.');
        }
        store().publishErrorCode(validate(publishErrorCodeInputSchema, input));
      },
      addCategory: async (name) => {
        if (requireUser().platformRole === 'user') {
          throw new ServiceError('forbidden', 'Only editors and administrators can add categories.');
        }
        const trimmed = name.trim();
        if (!trimmed) throw new ServiceError('invalid_input', 'Enter a category name.');
        store().addCategory(trimmed);
      },
      addBrand: async (name) => {
        if (requireUser().platformRole === 'user') {
          throw new ServiceError('forbidden', 'Only editors and administrators can add brands.');
        }
        const trimmed = name.trim();
        if (!trimmed) throw new ServiceError('invalid_input', 'Enter a brand name.');
        store().addBrand(trimmed);
      },
      addModel: async (modelNumber) => {
        if (requireUser().platformRole === 'user') {
          throw new ServiceError('forbidden', 'Only editors and administrators can add models.');
        }
        const trimmed = modelNumber.trim();
        if (!trimmed) throw new ServiceError('invalid_input', 'Enter a model number.');
        store().addModel(trimmed);
      },
    },
  };
}
