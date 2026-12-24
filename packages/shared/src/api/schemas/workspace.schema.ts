import { z } from 'zod';

import { applianceSchema } from './appliance.schema';
import { issueSchema, maintenanceTaskSchema, repairSchema } from './care.schema';
import { errorCodeResultSchema } from './decoder.schema';
import {
  documentItemSchema,
  householdInvitationSchema,
  householdMemberSchema,
} from './household.schema';
import { purchaseSchema } from './purchase.schema';

export const feedbackReasonSchema = z.enum(['incorrect', 'outdated', 'unhelpful']);

export const codeRequestSchema = z.object({
  id: z.string(),
  brand: z.string(),
  code: z.string(),
  category: z.string().optional(),
  model: z.string().optional(),
  createdAt: z.string(),
});

export const decoderFeedbackSchema = z.object({
  id: z.string(),
  errorCodeId: z.string(),
  helpful: z.boolean(),
  reason: feedbackReasonSchema.optional(),
  note: z.string().optional(),
  createdAt: z.string(),
});

export const auditLogEntrySchema = z.object({
  id: z.string(),
  actor: z.string(),
  action: z.string(),
  target: z.string(),
  timestamp: z.string(),
});

export const reminderItemSchema = z.object({
  id: z.string(),
  recordType: z.enum(['return_window', 'warranty', 'maintenance']),
  applianceId: z.string().optional(),
  title: z.string(),
  targetDate: z.string(),
  leadDays: z.number().int().nonnegative(),
  channel: z.enum(['in_app', 'email']),
  sent: z.boolean(),
  /** Switched off by the person; kept so it is not added again automatically. */
  isOff: z.boolean().optional(),
});

export const notificationItemSchema = z.object({
  id: z.string(),
  title: z.string(),
  body: z.string(),
  targetPath: z.string(),
  createdAt: z.string(),
  read: z.boolean(),
});

export const activityItemSchema = z.object({
  id: z.string(),
  label: z.string(),
  targetPath: z.string(),
  timestamp: z.string(),
});

// Private household records. Reminders and notifications are personal and saved per member.
export const workspaceSchema = z.object({
  householdId: z.string(),
  householdName: z.string(),
  members: z.array(householdMemberSchema),
  invitations: z.array(householdInvitationSchema).default([]),
  appliances: z.array(applianceSchema),
  purchases: z.array(purchaseSchema),
  issues: z.array(issueSchema),
  repairs: z.array(repairSchema),
  maintenance: z.array(maintenanceTaskSchema),
  documents: z.array(documentItemSchema),
  reminders: z.array(reminderItemSchema),
  activities: z.array(activityItemSchema),
  notifications: z.array(notificationItemSchema).default([]),
});

// Public decoder content, kept apart from private records (SRS 2.11).
export const knowledgeBaseSchema = z.object({
  errorCodes: z.array(errorCodeResultSchema),
  feedback: z.array(decoderFeedbackSchema),
  codeRequests: z.array(codeRequestSchema).default([]),
  auditLogs: z.array(auditLogEntrySchema),
});

export type FeedbackReason = z.infer<typeof feedbackReasonSchema>;
export type CodeRequest = z.infer<typeof codeRequestSchema>;
export type DecoderFeedback = z.infer<typeof decoderFeedbackSchema>;
export type AuditLogEntry = z.infer<typeof auditLogEntrySchema>;
export type ReminderItem = z.infer<typeof reminderItemSchema>;
export type NotificationItem = z.infer<typeof notificationItemSchema>;
export type ActivityItem = z.infer<typeof activityItemSchema>;
export type Workspace = z.infer<typeof workspaceSchema>;
export type KnowledgeBase = z.infer<typeof knowledgeBaseSchema>;
