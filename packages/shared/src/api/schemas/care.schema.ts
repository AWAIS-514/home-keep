import { z } from 'zod';

export const repairStatusSchema = z.enum([
  'reported',
  'investigating',
  'awaiting_technician',
  'awaiting_parts',
  'repaired',
  'closed',
]);

export const issueSchema = z.object({
  id: z.string(),
  /** Who added it. Records without a name belong to the household owner. */
  createdBy: z.string().optional(),
  applianceId: z.string().optional(),
  errorCode: z.string().optional(),
  symptoms: z.string().min(1),
  reportedDate: z.string(),
  status: z.enum(['open', 'resolved']),
  troubleshootingAttempted: z.string().optional(),
  outcome: z.string().optional(),
  resolvedDate: z.string().optional(),
});

export const repairSchema = z.object({
  id: z.string(),
  /** Who added it. Records without a name belong to the household owner. */
  createdBy: z.string().optional(),
  applianceId: z.string(),
  issueId: z.string().optional(),
  /** What was noticed; the diagnosis is what turned out to be the cause. */
  problem: z.string().optional(),
  /** Empty until someone is chosen. */
  technicianName: z.string(),
  technicianContact: z.string().optional(),
  visitDate: z.string(),
  /** Empty until the cause is known. */
  diagnosis: z.string(),
  labourCost: z.number().nonnegative().default(0),
  partsCost: z.number().nonnegative().default(0),
  otherCost: z.number().nonnegative().optional(),
  totalCost: z.number().nonnegative(),
  currency: z.string().default('USD'),
  replacedComponents: z.array(z.string()).default([]),
  status: repairStatusSchema,
  notes: z.string().optional(),
});

export const maintenanceStatusSchema = z.enum(['upcoming', 'completed', 'skipped', 'rescheduled']);

export const maintenanceTaskSchema = z.object({
  id: z.string(),
  /** Who added it. Records without a name belong to the household owner. */
  createdBy: z.string().optional(),
  applianceId: z.string(),
  applianceName: z.string(),
  title: z.string().min(1),
  description: z.string().optional(),
  dueDate: z.string(),
  repeatIntervalDays: z.number().int().positive().optional(),
  status: maintenanceStatusSchema,
  /** The day it was completed or skipped. */
  finishedDate: z.string().optional(),
  /** The next round of a repeating task, created when this one was finished. */
  nextTaskId: z.string().optional(),
  estimatedCost: z.number().nonnegative().default(0),
  actualCost: z.number().nonnegative().optional(),
  currency: z.string().default('USD'),
  notes: z.string().optional(),
});

export type RepairStatus = z.infer<typeof repairStatusSchema>;
export type Issue = z.infer<typeof issueSchema>;
export type Repair = z.infer<typeof repairSchema>;
export type MaintenanceStatus = z.infer<typeof maintenanceStatusSchema>;
export type MaintenanceTask = z.infer<typeof maintenanceTaskSchema>;
