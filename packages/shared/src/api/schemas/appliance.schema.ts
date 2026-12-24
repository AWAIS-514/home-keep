import { z } from 'zod';

export const applianceStatusSchema = z.enum(['active', 'stored', 'sold', 'donated', 'disposed']);
export const coverageStateSchema = z.enum(['active', 'expiring_soon', 'expired']);
export const returnWindowStateSchema = z.enum(['open', 'closing_soon', 'closed']);

// Warranty and ReturnWindow are separate records per SRS Section 8.
export const warrantySchema = z.object({
  id: z.string(),
  applianceId: z.string(),
  provider: z.string().min(1),
  isExtended: z.boolean().default(false),
  startDate: z.string(),
  endDate: z.string(),
  isEstimatedEnd: z.boolean().default(false),
  state: coverageStateSchema,
  termsNote: z.string().optional(),
  claimStatus: z.string().optional(),
  claimReference: z.string().optional(),
});

export const returnWindowSchema = z.object({
  id: z.string(),
  purchaseId: z.string(),
  deadlineDate: z.string(),
  sellerPolicyNote: z.string().optional(),
  state: returnWindowStateSchema,
});

export const applianceSchema = z.object({
  id: z.string(),
  householdId: z.string(),
  /** Who added it. Records without a name belong to the household owner. */
  createdBy: z.string().optional(),
  /** Only the person who added it can see it. */
  isPrivate: z.boolean().optional(),
  name: z.string().min(1),
  category: z.string().min(1),
  brand: z.string().min(1),
  model: z.string().min(1),
  serialNumber: z.string().optional(),
  roomLocation: z.string().min(1),
  status: applianceStatusSchema,
  purchaseDate: z.string().optional(),
  installationDate: z.string().optional(),
  purchasePrice: z.number().nonnegative().optional(),
  currency: z.string().default('USD'),
  imageUrl: z.string().optional(),
  imageFileId: z.string().optional(),
  notes: z.string().optional(),
  warranty: warrantySchema.optional(),
  returnWindow: returnWindowSchema.optional(),
});

export type ApplianceStatus = z.infer<typeof applianceStatusSchema>;
export type CoverageState = z.infer<typeof coverageStateSchema>;
export type ReturnWindowState = z.infer<typeof returnWindowStateSchema>;
export type Warranty = z.infer<typeof warrantySchema>;
export type ReturnWindow = z.infer<typeof returnWindowSchema>;
export type Appliance = z.infer<typeof applianceSchema>;
