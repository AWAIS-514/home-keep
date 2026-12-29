import type { ApplicabilityLevel } from '@homekeep/shared';

export function getMobileApplicabilityMeta(
  level: ApplicabilityLevel,
): { label: string; tone: 'sage' | 'copper' | 'neutral' } {
  if (level === 'exact_model') return { label: 'Exact Model Match', tone: 'sage' };
  if (level === 'model_family') return { label: 'Model Family', tone: 'copper' };
  return { label: 'Model-Agnostic (Verify Manual)', tone: 'neutral' };
}
