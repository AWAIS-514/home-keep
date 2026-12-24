import { z } from 'zod';

import { applianceSchema, returnWindowSchema, warrantySchema } from './appliance.schema';
import { issueSchema, maintenanceTaskSchema, repairSchema } from './care.schema';
import { userSchema } from './auth.schema';
import { currencyCodeSchema, isoDateSchema, moneyAmountSchema } from './common.schema';
import { errorCodeResultSchema } from './decoder.schema';
import { documentItemSchema } from './household.schema';
import { purchaseItemSchema } from './purchase.schema';
import { codeRequestSchema, decoderFeedbackSchema, reminderItemSchema } from './workspace.schema';
import { calculatePurchaseTotal } from '../../utils/purchases';
import { getTodayIso } from '../../utils/region';

const requiredText = (label: string) => z.string().trim().min(1, `${label} is required`);

const webAddressSchema = z
  .string()
  .trim()
  .regex(/^https?:\/\/[^\s/]+\.[^\s]+$/i, 'Enter a full web address starting with https://');

const leadDaysSchema = z
  .number()
  .int('Use whole days')
  .min(1, 'Remind at least 1 day before')
  .max(90, 'Remind at most 90 days before');

export const applianceInputSchema = applianceSchema
  .omit({
    id: true,
    householdId: true,
    createdBy: true,
    warranty: true,
    returnWindow: true,
    imageFileId: true,
  })
  .extend({
    name: requiredText('Product name'),
    brand: requiredText('Brand'),
    model: requiredText('Model number'),
    purchaseDate: isoDateSchema.optional(),
    installationDate: isoDateSchema.optional(),
    category: requiredText('Category'),
    roomLocation: requiredText('Room or location'),
    purchasePrice: moneyAmountSchema.optional(),
    currency: currencyCodeSchema,
  });

export const warrantyInputSchema = warrantySchema
  .omit({ id: true, applianceId: true, state: true })
  .extend({
    provider: requiredText('Coverage provider'),
    startDate: isoDateSchema,
    endDate: isoDateSchema,
  })
  .refine((w) => w.endDate >= w.startDate, {
    message: 'Warranty end date cannot be before its start date',
    path: ['endDate'],
  });

export const returnWindowInputSchema = returnWindowSchema
  .omit({ id: true, purchaseId: true, state: true })
  .extend({ deadlineDate: isoDateSchema });

const purchaseItemInputSchema = purchaseItemSchema
  .extend({
    id: z.string().optional(),
    name: requiredText('Item name'),
    brand: requiredText('Brand'),
    quantity: z
      .number({ invalid_type_error: 'Enter a quantity' })
      .int('Use a whole quantity')
      .positive('Quantity must be at least 1'),
    unitPrice: moneyAmountSchema,
    /** Creates an appliance profile from this line and links it. */
    newAppliance: z
      .object({ category: requiredText('Category'), roomLocation: requiredText('Room') })
      .optional(),
  })
  .refine((item) => item.quantity === 1 || !(item.applianceId || item.newAppliance), {
    message: 'An appliance line needs quantity 1. Add one line for each appliance.',
  })
  .refine((item) => !item.newAppliance || Boolean(item.model?.trim()), {
    message: 'Add the model number to create an appliance profile.',
  });

export const purchaseInputSchema = z
  .object({
    seller: requiredText('Seller'),
    purchaseDate: isoDateSchema,
    currency: currencyCodeSchema,
    orderReference: z.string().trim().optional(),
    paymentNote: z
      .string()
      .trim()
      .refine((note) => !/(?:\d[ -]?){12,}/.test(note), 'Do not enter a full card number.')
      .optional(),
    items: z.array(purchaseItemInputSchema).min(1, 'Add at least one item'),
    extraCharges: moneyAmountSchema.optional(),
    discount: moneyAmountSchema.optional(),
    returnDeadline: isoDateSchema.optional(),
    returnPolicyNote: z.string().trim().optional(),
    isPrivate: z.boolean().optional(),
  })
  .refine((p) => calculatePurchaseTotal(p) >= 0, 'The discount is larger than the purchase.')
  .refine(
    (p) => !p.returnDeadline || p.returnDeadline >= p.purchaseDate,
    'Return deadline cannot be before the purchase date',
  )
  .refine((p) => {
    const links = p.items.flatMap((item) => item.applianceId ?? []);
    return new Set(links).size === links.length;
  }, 'Each appliance can be linked to only one line of a purchase.');

export const reminderInputSchema = reminderItemSchema
  .pick({ applianceId: true, recordType: true, channel: true })
  .extend({ leadDays: leadDaysSchema });

const pastDateSchema = isoDateSchema.refine(
  (date) => date <= getTodayIso(),
  'The date cannot be in the future',
);
const optionalText = z
  .string()
  .trim()
  .transform((text) => text || undefined)
  .optional();

export const issueInputSchema = issueSchema
  .omit({ id: true, createdBy: true, resolvedDate: true })
  .extend({
    symptoms: requiredText('Symptoms'),
    errorCode: optionalText,
    troubleshootingAttempted: optionalText,
    outcome: optionalText,
    reportedDate: pastDateSchema,
  });

export const repairInputSchema = repairSchema
  .omit({ id: true, createdBy: true, totalCost: true })
  .extend({
    applianceId: requiredText('Appliance'),
    problem: requiredText('Problem'),
    technicianName: z.string().trim().default(''),
    technicianContact: optionalText,
    diagnosis: z.string().trim().default(''),
    notes: optionalText,
    visitDate: isoDateSchema,
    labourCost: moneyAmountSchema,
    partsCost: moneyAmountSchema,
    otherCost: moneyAmountSchema.optional(),
    currency: currencyCodeSchema,
  })
  .refine((r) => r.status !== 'repaired' || r.technicianName, {
    message: 'Enter who did the repair before marking it repaired.',
  })
  .refine((r) => r.status !== 'repaired' || r.diagnosis, {
    message: 'Enter the diagnosis before marking it repaired.',
  })
  .refine((r) => r.status !== 'repaired' || r.visitDate <= getTodayIso(), {
    message: 'A finished repair cannot have a date in the future.',
  });

export const maintenanceInputSchema = maintenanceTaskSchema.pick({ applianceId: true }).extend({
  applianceId: requiredText('Appliance'),
  title: requiredText('Task'),
  description: optionalText,
  dueDate: isoDateSchema,
  repeatIntervalDays: z
    .number({ invalid_type_error: 'Enter how many days between rounds' })
    .int('Use whole days')
    .min(1, 'Repeat after at least 1 day')
    .max(3650, 'Repeat within 10 years')
    .optional(),
  estimatedCost: moneyAmountSchema.default(0),
  currency: currencyCodeSchema,
});

const finishTaskSchema = z.object({
  notes: optionalText,
  /** Replaces the suggested date of the next round. */
  nextDueDate: isoDateSchema.optional(),
});

export const completeTaskInputSchema = finishTaskSchema
  .extend({ date: pastDateSchema, cost: moneyAmountSchema.default(0) })
  .refine((t) => !t.nextDueDate || t.nextDueDate > t.date, {
    message: 'The next date must be after the day it was done.',
  });

export const skipTaskInputSchema = finishTaskSchema;

export const rescheduleDateSchema = isoDateSchema.refine(
  (date) => date >= getTodayIso(),
  'Choose today or a later date',
);

export const documentUploadInputSchema = documentItemSchema
  .pick({ type: true, applianceId: true, purchaseId: true, repairId: true, isPrivate: true })
  .extend({ title: requiredText('Document title') });

export const manualLinkInputSchema = z.object({
  title: requiredText('Manual title'),
  url: webAddressSchema,
  applianceId: z.string().optional(),
  isPrivate: z.boolean().optional(),
});

export const inviteMemberInputSchema = z.object({
  /** Left out for a link that anyone may use once. */
  email: z.string().trim().email('Enter a valid email address').optional(),
  role: z.enum(['admin', 'member']),
});

// Safety content is never defaulted: an editor must supply every field (SRS Section 8, FR-024).
export const publishErrorCodeInputSchema = errorCodeResultSchema
  .omit({ id: true, isSample: true })
  .extend({
    category: requiredText('Category'),
    brand: requiredText('Brand'),
    code: requiredText('Error code').transform((code) => code.toUpperCase()),
    title: requiredText('Fault title'),
    explanation: requiredText('Explanation'),
    possibleCauses: z.array(z.string().trim().min(1)).min(1, 'Add at least one possible cause'),
    safeChecks: errorCodeResultSchema.shape.safeChecks.min(1, 'Add at least one safe check'),
    escalationGuidance: requiredText('Technician guidance'),
    sourceReference: requiredText('Source reference'),
    manualUrl: webAddressSchema.optional(),
    lastReviewedDate: isoDateSchema.refine(
      (date) => date <= getTodayIso(),
      'Review date cannot be in the future',
    ),
  });

export const feedbackInputSchema = decoderFeedbackSchema
  .omit({ id: true, createdAt: true })
  .extend({ note: z.string().trim().max(500, 'Use at most 500 characters').optional() });

export const codeRequestInputSchema = codeRequestSchema.omit({ id: true, createdAt: true }).extend({
  brand: requiredText('Brand').pipe(z.string().max(60)),
  code: requiredText('Error code').pipe(z.string().max(20)),
});

export const householdNameSchema = requiredText('Household name').pipe(
  z.string().max(60, 'Use at most 60 characters'),
);

export const profileInputSchema = userSchema
  .omit({ id: true, email: true, platformRole: true, emailVerified: true, onboarded: true })
  .extend({
    name: z.string().trim().min(2, 'Name must be at least 2 characters'),
    country: requiredText('Country'),
    timeZone: requiredText('Time zone'),
    preferredCurrency: currencyCodeSchema,
    reminderLeadDays: leadDaysSchema,
  });

export type ProfileInput = z.input<typeof profileInputSchema>;
export type ApplianceInput = z.input<typeof applianceInputSchema>;
export type WarrantyInput = z.input<typeof warrantyInputSchema>;
export type ReturnWindowInput = z.input<typeof returnWindowInputSchema>;
export type PurchaseInput = z.input<typeof purchaseInputSchema>;
export type ReminderInput = z.input<typeof reminderInputSchema>;
export type IssueInput = z.input<typeof issueInputSchema>;
export type RepairInput = z.input<typeof repairInputSchema>;
export type MaintenanceInput = z.input<typeof maintenanceInputSchema>;
export type CompleteTaskInput = z.input<typeof completeTaskInputSchema>;
export type SkipTaskInput = z.input<typeof skipTaskInputSchema>;
export type DocumentUploadInput = z.input<typeof documentUploadInputSchema>;
export type ManualLinkInput = z.input<typeof manualLinkInputSchema>;
export type InviteMemberInput = z.input<typeof inviteMemberInputSchema>;
export type FeedbackInput = z.input<typeof feedbackInputSchema>;
export type CodeRequestInput = z.input<typeof codeRequestInputSchema>;
export type PublishErrorCodeInput = z.input<typeof publishErrorCodeInputSchema>;
