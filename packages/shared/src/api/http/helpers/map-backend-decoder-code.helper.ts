import type { ApplicabilityLevel, ErrorCodeResult } from '../../schemas';
import type { BackendDecoderCodeDto } from '../types';
import { toIsoDateOnly } from './to-iso-date.helper';

function mapApplicability(
  applicability: BackendDecoderCodeDto['applicability'],
): ApplicabilityLevel {
  if (applicability === 'exact_model') return 'exact_model';
  if (applicability === 'brand_family') return 'model_family';
  return 'brand_agnostic';
}

function mapSeverity(
  severity: BackendDecoderCodeDto['severity'],
): ErrorCodeResult['severity'] {
  if (severity === 'critical' || severity === 'high') return 'high';
  if (severity === 'low') return 'low';
  return 'medium';
}

export function mapBackendDecoderCode(dto: BackendDecoderCodeDto): ErrorCodeResult {
  const causes = dto.possibleCauses
    ? dto.possibleCauses
        .split(/\r?\n|;/)
        .map((c) => c.trim())
        .filter(Boolean)
    : [];

  return {
    id: dto.id,
    category: dto.category?.name ?? 'Appliance',
    brand: dto.brand?.name ?? 'Generic',
    ...(dto.catalogueModel?.modelNumber || dto.catalogueModel?.name
      ? { model: dto.catalogueModel.modelNumber ?? dto.catalogueModel.name }
      : {}),
    code: dto.code,
    title: dto.title,
    explanation: dto.meaning,
    severity: mapSeverity(dto.severity),
    applicability: mapApplicability(dto.applicability),
    possibleCauses: causes.length > 0 ? causes : ['Check manufacturer manual for details.'],
    safeChecks: (dto.steps ?? []).map((step, index) => ({
      id: step.id ?? `${dto.id}-step-${index + 1}`,
      sequence: step.sequence ?? index + 1,
      instruction: step.instruction,
      ...(step.safetyNote ? { safetyNote: step.safetyNote } : {}),
      requiresQualifiedTechnician: Boolean(step.requiresProfessional),
    })),
    escalationGuidance:
      dto.escalationAdvice ?? 'Contact a qualified service technician if the fault persists.',
    sourceReference: dto.sourceName ?? 'HomeKeep Knowledge Base',
    lastReviewedDate:
      toIsoDateOnly(dto.reviewedAt) ??
      toIsoDateOnly(dto.updatedAt) ??
      toIsoDateOnly(dto.createdAt) ??
      new Date().toISOString().slice(0, 10),
    ...(dto.sourceUrl ? { manualUrl: dto.sourceUrl } : {}),
  };
}
