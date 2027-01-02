import { create } from 'zustand';

import {
  mockAppliances,
  mockDocuments,
  mockErrorCodes,
  mockHousehold,
  mockMaintenance,
  mockPurchases,
  mockRepairs,
} from '../api/mockData';
import type {
  ActivityItem,
  Appliance,
  ApplianceStatus,
  AuditLogEntry,
  CodeRequest,
  DecoderFeedback,
  DocumentItem,
  ErrorCodeResult,
  FeedbackReason,
  HouseholdInvitation,
  HouseholdMember,
  HouseholdSummary,
  Issue,
  KnowledgeBase,
  MaintenanceStatus,
  MaintenanceTask,
  NotificationItem,
  Purchase,
  ReminderItem,
  Repair,
  RepairStatus,
  ReturnWindow,
  Warranty,
  Workspace,
} from '../api/schemas';
import {
  computeCoverageState,
  computeReturnWindowState,
  getTodayIso as todayIso,
  makeId,
} from '../utils';

interface HomeKeepDataState {
  appliances: Appliance[];
  purchases: Purchase[];
  issues: Issue[];
  repairs: Repair[];
  maintenance: MaintenanceTask[];
  documents: DocumentItem[];
  reminders: ReminderItem[];
  activities: ActivityItem[];
  notifications: NotificationItem[];
  householdId: string;
  householdName: string;
  members: HouseholdMember[];
  invitations: HouseholdInvitation[];
  /** Every household the signed-in person belongs to. */
  households: HouseholdSummary[];
  errorCodes: ErrorCodeResult[];
  feedback: DecoderFeedback[];
  codeRequests: CodeRequest[];
  auditLogs: AuditLogEntry[];

  // Loaded by the service layer when a session opens or closes
  replaceWorkspace: (workspace: Workspace) => void;
  updateWorkspace: (patch: Partial<Workspace>) => void;
  replaceKnowledgeBase: (knowledgeBase: KnowledgeBase) => void;
  /** Clears household workspace data after sign-out (matches mock session close). */
  clearWorkspaceSnapshot: () => void;

  // Purchases & OCR (SRS 2.2)
  addPurchase: (purchase: Omit<Purchase, 'id'>) => Purchase;
  updatePurchase: (id: string, patch: Partial<Omit<Purchase, 'id'>>) => void;
  archivePurchase: (id: string) => void;
  linkPurchaseToAppliances: (purchaseId: string, applianceIds: string[]) => void;

  // Appliances, Warranties & Return Windows (SRS 2.3 & 2.4)
  addAppliance: (appliance: Omit<Appliance, 'id'>) => Appliance;
  updateAppliance: (id: string, patch: Partial<Omit<Appliance, 'id'>>) => void;
  updateApplianceStatus: (id: string, status: ApplianceStatus) => void;
  upsertWarranty: (applianceId: string, warranty: Omit<Warranty, 'id' | 'applianceId'>) => void;
  upsertReturnWindow: (applianceId: string, returnWindow: Omit<ReturnWindow, 'id'>) => void;

  // Reminders & Alerts (SRS 2.1, 2.4, Sec 12)
  addReminder: (reminder: Omit<ReminderItem, 'id' | 'sent'>) => ReminderItem;
  triggerTestReminder: (id?: string) => string;

  // Issues & Repairs
  addIssue: (issue: Omit<Issue, 'id'>) => void;
  toggleIssueResolved: (id: string) => void;
  addRepair: (repair: Omit<Repair, 'id'>) => void;
  updateRepairStatus: (id: string, status: RepairStatus) => void;

  // Maintenance
  addMaintenanceTask: (task: Omit<MaintenanceTask, 'id'>) => void;
  updateMaintenanceStatus: (id: string, status: MaintenanceStatus, notes?: string, cost?: number) => void;
  rescheduleMaintenanceTask: (id: string, nextDueDate: string, notes?: string) => void;

  // Documents
  addDocument: (doc: Omit<DocumentItem, 'id'>) => DocumentItem;
  deleteDocument: (id: string) => void;

  // Household
  renameHousehold: (name: string) => void;
  inviteMember: (name: string, email: string, role: HouseholdMember['role']) => void;
  updateMemberRole: (userId: string, role: HouseholdMember['role']) => void;
  removeMember: (userId: string) => void;

  // Admin Catalog & Content
  categories: string[];
  brands: string[];
  models: string[];
  addCategory: (name: string) => void;
  addBrand: (name: string) => void;
  addModel: (modelNumber: string) => void;

  // Decoder Feedback & Admin
  submitDecoderFeedback: (
    errorCodeId: string,
    helpful: boolean,
    note?: string,
    reason?: FeedbackReason,
  ) => void;
  requestErrorCode: (request: Omit<CodeRequest, 'id' | 'createdAt'>) => void;
  publishErrorCode: (entry: Omit<ErrorCodeResult, 'id'>) => void;
}

export const useHomeKeepDataStore = create<HomeKeepDataState>((set, get) => ({
  appliances: mockAppliances,
  purchases: mockPurchases,
  issues: [
    {
      id: 'iss-1',
      applianceId: 'app-2',
      symptoms: 'Ice maker slow to refill',
      reportedDate: '2026-11-01',
      status: 'resolved',
      troubleshootingAttempted: 'Checked water line valve',
      outcome: 'Replaced water inlet valve',
      resolvedDate: '2026-11-04',
    },
  ],
  repairs: mockRepairs,
  maintenance: mockMaintenance,
  documents: mockDocuments,
  reminders: [
    {
      id: 'rem-1',
      recordType: 'return_window',
      applianceId: 'app-3',
      title: 'Bosch 800 Dishwasher Return Window',
      targetDate: '2026-12-27',
      leadDays: 3,
      channel: 'in_app',
      sent: false,
    },
  ],
  activities: [
    {
      id: 'act-1',
      label: 'Added Bosch 800 Series Dishwasher & Best Buy receipt',
      targetPath: '/appliances/app-3',
      timestamp: '2026-12-10',
    },
    {
      id: 'act-2',
      label: 'Logged ice maker valve repair on LG Fridge ($145)',
      targetPath: '/appliances/app-2',
      timestamp: '2026-11-04',
    },
  ],
  notifications: [],
  householdId: mockHousehold.id,
  householdName: mockHousehold.name,
  members: mockHousehold.members,
  invitations: [],
  households: [],
  errorCodes: mockErrorCodes,
  categories: ['Washing Machine', 'Kitchen', 'Dishwasher', 'HVAC', 'Appliance'],
  brands: ['Samsung', 'LG', 'Bosch', 'Whirlpool', 'Dyson'],
  models: ['WW90T554DAX', 'LRMVS3006S', 'SHPM88Z75N'],
  feedback: [],
  codeRequests: [],
  auditLogs: [
    {
      id: 'aud-1',
      actor: 'Content Editor',
      action: 'Published error code',
      target: 'Samsung 4C (WW90T554DAX)',
      timestamp: '2026-11-15',
    },
  ],

  replaceWorkspace: (workspace) => set(workspace),
  updateWorkspace: (patch) => set(patch),
  replaceKnowledgeBase: (knowledgeBase) => set(knowledgeBase),
  clearWorkspaceSnapshot: () =>
    set({
      appliances: [],
      purchases: [],
      issues: [],
      repairs: [],
      maintenance: [],
      documents: [],
      reminders: [],
      activities: [],
      notifications: [],
      householdId: '',
      householdName: '',
      members: [],
      invitations: [],
      households: [],
    }),

  addPurchase: (input) => {
    const created: Purchase = { ...input, id: makeId('pur') };
    set((s) => ({
      purchases: [created, ...s.purchases],
      activities: [
        {
          id: makeId('act'),
          label: `Saved purchase: ${created.productName} (${created.seller})`,
          targetPath: `/purchases/${created.id}`,
          timestamp: todayIso(),
        },
        ...s.activities,
      ],
    }));
    return created;
  },

  updatePurchase: (id, patch) =>
    set((s) => ({
      purchases: s.purchases.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    })),

  archivePurchase: (id) =>
    set((s) => ({
      purchases: s.purchases.map((p) => (p.id === id ? { ...p, archived: true } : p)),
    })),

  linkPurchaseToAppliances: (purchaseId, applianceIds) =>
    set((s) => ({
      purchases: s.purchases.map((p) =>
        p.id === purchaseId ? { ...p, linkedApplianceIds: applianceIds } : p,
      ),
    })),

  addAppliance: (input) => {
    const created: Appliance = { ...input, id: makeId('app') };
    set((s) => ({
      appliances: [created, ...s.appliances],
      activities: [
        {
          id: makeId('act'),
          label: `Registered appliance: ${created.name}`,
          targetPath: `/appliances/${created.id}`,
          timestamp: todayIso(),
        },
        ...s.activities,
      ],
    }));
    return created;
  },

  updateAppliance: (id, patch) =>
    set((s) => ({
      appliances: s.appliances.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    })),

  updateApplianceStatus: (id, status) =>
    set((s) => ({
      appliances: s.appliances.map((a) => (a.id === id ? { ...a, status } : a)),
    })),

  upsertWarranty: (applianceId, warranty) =>
    set((s) => ({
      appliances: s.appliances.map((a) =>
        a.id === applianceId
          ? {
              ...a,
              warranty: {
                ...warranty,
                state: computeCoverageState(warranty.endDate),
                id: a.warranty?.id ?? makeId('war'),
                applianceId,
              },
            }
          : a,
      ),
    })),

  upsertReturnWindow: (applianceId, returnWindow) =>
    set((s) => ({
      appliances: s.appliances.map((a) =>
        a.id === applianceId
          ? {
              ...a,
              returnWindow: {
                ...returnWindow,
                state: computeReturnWindowState(returnWindow.deadlineDate),
                id: a.returnWindow?.id ?? makeId('ret'),
              },
            }
          : a,
      ),
    })),

  addReminder: (input) => {
    const created: ReminderItem = { ...input, id: makeId('rem'), sent: false };
    set((s) => ({ reminders: [created, ...s.reminders] }));
    return created;
  },

  triggerTestReminder: (id) => {
    const reminders = get().reminders;
    const target = (id ? reminders.find((r) => r.id === id) : reminders[0]) ?? {
      id: makeId('rem'),
      recordType: 'warranty' as const,
      title: 'Test HomeKeep Deadline Reminder',
      targetDate: todayIso(),
      leadDays: 3,
      channel: 'in_app' as const,
      sent: false,
    };
    set((s) => ({
      reminders: s.reminders.some((r) => r.id === target.id)
        ? s.reminders.map((r) => (r.id === target.id ? { ...r, sent: true } : r))
        : [{ ...target, sent: true }, ...s.reminders],
      activities: [
        {
          id: makeId('act'),
          label: `Test reminder delivered: ${target.title} (${target.channel})`,
          targetPath: target.applianceId ? `/appliances/${target.applianceId}` : '/',
          timestamp: todayIso(),
        },
        ...s.activities,
      ],
    }));
    return `Test reminder delivered for "${target.title}" via ${target.channel}.`;
  },

  addIssue: (input) => set((s) => ({ issues: [{ ...input, id: makeId('iss') }, ...s.issues] })),

  toggleIssueResolved: (id) =>
    set((s) => ({
      issues: s.issues.map((i) =>
        i.id === id ? { ...i, status: i.status === 'resolved' ? 'open' : 'resolved' } : i,
      ),
    })),

  addRepair: (input) => set((s) => ({ repairs: [{ ...input, id: makeId('rep') }, ...s.repairs] })),

  updateRepairStatus: (id, status) =>
    set((s) => ({
      repairs: s.repairs.map((r) => (r.id === id ? { ...r, status } : r)),
    })),

  addMaintenanceTask: (input) =>
    set((s) => ({ maintenance: [{ ...input, id: makeId('mnt') }, ...s.maintenance] })),

  updateMaintenanceStatus: (id, status, notes, cost) =>
    set((s) => ({
      maintenance: s.maintenance.map((m) =>
        m.id === id
          ? {
              ...m,
              status,
              notes: notes !== undefined ? notes : m.notes,
              estimatedCost: cost !== undefined ? cost : m.estimatedCost,
              finishedDate: status === 'completed' ? todayIso() : m.finishedDate,
            }
          : m,
      ),
    })),

  addDocument: (input) => {
    const created: DocumentItem = { ...input, id: makeId('doc') };
    set((s) => ({ documents: [created, ...s.documents] }));
    return created;
  },

  deleteDocument: (id) => set((s) => ({ documents: s.documents.filter((d) => d.id !== id) })),

  renameHousehold: (name) => set({ householdName: name }),

  requestErrorCode: (request) =>
    set((s) => ({
      codeRequests: [{ ...request, id: makeId('req'), createdAt: todayIso() }, ...s.codeRequests],
    })),

  submitDecoderFeedback: (errorCodeId, helpful, note, reason) =>
    set((s) => ({
      feedback: [
        {
          id: makeId('fb'),
          errorCodeId,
          helpful,
          reason,
          note,
          createdAt: todayIso(),
        },
        ...s.feedback,
      ],
    })),

  publishErrorCode: (entry) =>
    set((s) => ({
      errorCodes: [{ ...entry, id: makeId('err') }, ...s.errorCodes],
      auditLogs: [
        {
          id: makeId('aud'),
          actor: 'Admin',
          action: 'Published error code',
          target: `${entry.brand} ${entry.code}`,
          timestamp: todayIso(),
        },
        ...s.auditLogs,
      ],
    })),

  rescheduleMaintenanceTask: (id, nextDueDate, notes) =>
    set((s) => ({
      maintenance: s.maintenance.map((m) =>
        m.id === id
          ? { ...m, dueDate: nextDueDate, status: 'rescheduled', notes: notes ?? m.notes }
          : m,
      ),
    })),

  inviteMember: (name, email, role) =>
    set((s) => ({
      members: [
        ...s.members,
        { userId: makeId('usr'), name, email, role, invitationStatus: 'pending' },
      ],
    })),

  updateMemberRole: (userId, role) =>
    set((s) => ({
      members: s.members.map((m) => (m.userId === userId ? { ...m, role } : m)),
    })),

  removeMember: (userId) =>
    set((s) => ({ members: s.members.filter((m) => m.userId !== userId) })),

  addCategory: (name) =>
    set((s) => ({
      categories: s.categories.includes(name) ? s.categories : [...s.categories, name],
      auditLogs: [
        { id: makeId('aud'), actor: 'Admin', action: 'Added category', target: name, timestamp: todayIso() },
        ...s.auditLogs,
      ],
    })),

  addBrand: (name) =>
    set((s) => ({
      brands: s.brands.includes(name) ? s.brands : [...s.brands, name],
      auditLogs: [
        { id: makeId('aud'), actor: 'Admin', action: 'Added brand', target: name, timestamp: todayIso() },
        ...s.auditLogs,
      ],
    })),

  addModel: (modelNumber) =>
    set((s) => ({
      models: s.models.includes(modelNumber) ? s.models : [...s.models, modelNumber],
      auditLogs: [
        { id: makeId('aud'), actor: 'Admin', action: 'Added model', target: modelNumber, timestamp: todayIso() },
        ...s.auditLogs,
      ],
    })),
}));
