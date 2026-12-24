import { z } from 'zod';

export const applicabilityLevelSchema = z.enum(['exact_model', 'model_family', 'brand_agnostic']);

export const troubleshootingStepSchema = z.object({
  id: z.string(),
  sequence: z.number().int().positive(),
  instruction: z.string().min(1),
  safetyNote: z.string().optional(),
  requiresQualifiedTechnician: z.boolean().default(false),
});

export const errorCodeResultSchema = z.object({
  id: z.string(),
  category: z.string(),
  brand: z.string(),
  model: z.string().optional(),
  code: z.string(),
  title: z.string(),
  explanation: z.string(),
  severity: z.enum(['low', 'medium', 'high']),
  applicability: applicabilityLevelSchema,
  possibleCauses: z.array(z.string()),
  safeChecks: z.array(troubleshootingStepSchema),
  escalationGuidance: z.string(),
  sourceReference: z.string(),
  lastReviewedDate: z.string(),
  manualUrl: z.string().optional(),
  /** Shown with a warning and kept out of search engines until a source is verified. */
  isSample: z.boolean().optional(),
});

export type ApplicabilityLevel = z.infer<typeof applicabilityLevelSchema>;
export type TroubleshootingStep = z.infer<typeof troubleshootingStepSchema>;
export type ErrorCodeResult = z.infer<typeof errorCodeResultSchema>;
