import type { Warranty } from '../../schemas';
import type { BackendWarrantyDto } from '../types';
import { toIsoDateOnly } from './to-iso-date.helper';

export function mapBackendWarranty(dto: BackendWarrantyDto): Warranty {
  return {
    id: dto.id,
    applianceId: dto.applianceId,
    provider: dto.provider,
    isExtended: dto.type === 'extended',
    startDate: toIsoDateOnly(dto.startDate) ?? dto.startDate,
    endDate: toIsoDateOnly(dto.endDate) ?? dto.endDate,
    isEstimatedEnd: dto.isEstimatedEnd,
    state: dto.coverageState,
    termsNote: dto.terms ?? undefined,
    claimStatus: dto.claimStatus !== 'none' ? dto.claimStatus : undefined,
    claimReference: dto.claimReference ?? undefined,
  };
}
