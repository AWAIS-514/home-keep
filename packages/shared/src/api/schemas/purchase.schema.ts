import { z } from 'zod';

export const purchaseItemSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  brand: z.string().min(1),
  model: z.string().optional(),
  quantity: z.number().int().positive(),
  unitPrice: z.number().nonnegative(),
  applianceId: z.string().optional(),
});

// Product, brand, model, price and links are worked out from the items when there are any.
export const purchaseSchema = z.object({
  id: z.string(),
  householdId: z.string(),
  /** Who added it. Records without a name belong to the household owner. */
  createdBy: z.string().optional(),
  /** Only the person who added it can see it. */
  isPrivate: z.boolean().optional(),
  productName: z.string().min(1),
  brand: z.string().min(1),
  model: z.string().optional(),
  seller: z.string().min(1),
  purchaseDate: z.string(),
  price: z.number().nonnegative(),
  currency: z.string().default('USD'),
  orderReference: z.string().optional(),
  paymentNote: z.string().optional(),
  receiptFileUrl: z.string().optional(),
  items: z.array(purchaseItemSchema).optional(),
  extraCharges: z.number().nonnegative().optional(),
  discount: z.number().nonnegative().optional(),
  returnDeadline: z.string().optional(),
  returnPolicyNote: z.string().optional(),
  linkedApplianceIds: z.array(z.string()).default([]),
  archived: z.boolean().default(false),
});

export const ocrExtractedReceiptSchema = z.object({
  productName: z.string().optional(),
  brand: z.string().optional(),
  model: z.string().optional(),
  seller: z.string().optional(),
  purchaseDate: z.string().optional(),
  price: z.number().nonnegative().optional(),
  currency: z.string().default('USD'),
  orderReference: z.string().optional(),
  suggestedReturnDays: z.number().int().positive().optional(),
  confidence: z.number().min(0).max(1),
});

export type PurchaseItem = z.infer<typeof purchaseItemSchema>;
export type Purchase = z.infer<typeof purchaseSchema>;
export type OcrExtractedReceipt = z.infer<typeof ocrExtractedReceiptSchema>;
