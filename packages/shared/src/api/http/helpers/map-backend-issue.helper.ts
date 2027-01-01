import type { Issue } from '../../schemas';
import type { BackendIssueDto } from '../types';
import { toIsoDateOnly } from './to-iso-date.helper';

export function mapBackendIssue(dto: BackendIssueDto, createdBy?: string): Issue {
  const isResolved = dto.status === 'resolved' || dto.status === 'closed';
  return {
    id: dto.id,
    ...(createdBy ? { createdBy } : {}),
    ...(dto.applianceId ? { applianceId: dto.applianceId } : {}),
    ...(dto.errorCode ? { errorCode: dto.errorCode } : {}),
    symptoms: dto.symptoms ?? dto.title,
    reportedDate:
      toIsoDateOnly(dto.occurredAt) ??
      toIsoDateOnly(dto.createdAt) ??
      new Date().toISOString().slice(0, 10),
    status: isResolved ? 'resolved' : 'open',
    ...(dto.troubleshootingAttempted
      ? { troubleshootingAttempted: dto.troubleshootingAttempted }
      : {}),
    ...(dto.outcome ? { outcome: dto.outcome } : {}),
    ...(dto.resolvedAt ? { resolvedDate: toIsoDateOnly(dto.resolvedAt) } : {}),
  };
}
