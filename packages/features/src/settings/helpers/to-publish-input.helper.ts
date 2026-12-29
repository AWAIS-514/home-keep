import type { ApplicabilityLevel, PublishErrorCodeInput } from '@homekeep/shared';

import type { PublishCodeForm } from '../types/publish-code.types';

const toLines = (text: string): string[] =>
  text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

export function toPublishInput(
  form: PublishCodeForm,
  severity: PublishErrorCodeInput['severity'],
  modelMatch: ApplicabilityLevel,
): PublishErrorCodeInput {
  const model = form.model.trim();
  return {
    ...form,
    model: model || undefined,
    manualUrl: form.manualUrl.trim() || undefined,
    severity,
    // Without a model, a result must not claim to match one (FR-013).
    applicability: model ? modelMatch : 'brand_agnostic',
    possibleCauses: toLines(form.possibleCauses),
    safeChecks: toLines(form.safeChecks).map((instruction, index) => ({
      id: `step-${index + 1}`,
      sequence: index + 1,
      instruction,
      requiresQualifiedTechnician: false,
    })),
  };
}
