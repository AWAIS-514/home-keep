import { z } from 'zod';

export const householdRoleSchema = z.enum(['owner', 'admin', 'member']);
export const invitationStatusSchema = z.enum(['accepted', 'pending']);

export const householdMemberSchema = z.object({
  userId: z.string(),
  name: z.string(),
  email: z.string().email(),
  role: householdRoleSchema,
  invitationStatus: invitationStatusSchema,
  /** Lets a member change shared records that others added. */
  canEditShared: z.boolean().optional(),
});

export const householdInvitationSchema = z.object({
  code: z.string(),
  /** Missing for a link that anyone may use once. */
  email: z.string().email().optional(),
  role: householdRoleSchema,
  invitedBy: z.string(),
  /** The last day on which it works. */
  expiresOn: z.string(),
});

export const householdSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  ownerId: z.string(),
  createdAt: z.string(),
  members: z.array(householdMemberSchema),
});

export const documentTypeSchema = z.enum([
  'receipt',
  'invoice',
  'warranty_certificate',
  'manual',
  'installation_guide',
  'service_report',
]);

export const documentItemSchema = z.object({
  id: z.string(),
  /** Who added it. Records without a name belong to the household owner. */
  createdBy: z.string().optional(),
  /** Only the person who added it can see it. */
  isPrivate: z.boolean().optional(),
  title: z.string().min(1),
  type: documentTypeSchema,
  isPublicManualLink: z.boolean().default(false),
  url: z.string(),
  applianceId: z.string().optional(),
  purchaseId: z.string().optional(),
  repairId: z.string().optional(),
  fileId: z.string().optional(),
  fileName: z.string().optional(),
  mimeType: z.string().optional(),
  sizeBytes: z.number().nonnegative().optional(),
  uploadedAt: z.string(),
});

export const ownershipSummarySchema = z.object({
  currency: z.string().default('USD'),
  purchasesTotal: z.number().nonnegative(),
  repairsTotal: z.number().nonnegative(),
  maintenanceTotal: z.number().nonnegative(),
  grandTotal: z.number().nonnegative(),
  disclaimer: z.string(),
});

export type HouseholdRole = z.infer<typeof householdRoleSchema>;
export type HouseholdMember = z.infer<typeof householdMemberSchema>;
export type HouseholdInvitation = z.infer<typeof householdInvitationSchema>;
/** A household in the list of someone who belongs to it. */
export interface HouseholdSummary {
  id: string;
  name: string;
  role: HouseholdRole;
}
export type Household = z.infer<typeof householdSchema>;
export type DocumentType = z.infer<typeof documentTypeSchema>;
export type DocumentItem = z.infer<typeof documentItemSchema>;
export type OwnershipSummary = z.infer<typeof ownershipSummarySchema>;
