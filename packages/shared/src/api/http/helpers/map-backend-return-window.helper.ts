import type { ReturnWindow, ReturnWindowState } from '../../schemas';
import type { BackendReturnWindowDto } from '../types';
import { toIsoDateOnly } from './to-iso-date.helper';

function mapReturnWindowState(dto: BackendReturnWindowDto): ReturnWindowState {
  if (dto.status !== 'open' || dto.isPastDeadline) return 'closed';
  return dto.isExpiringSoon ? 'closing_soon' : 'open';
}

export function mapBackendReturnWindow(dto: BackendReturnWindowDto): ReturnWindow {
  return {
    id: dto.id,
    purchaseId: dto.purchaseId,
    deadlineDate: toIsoDateOnly(dto.deadline) ?? dto.deadline,
    sellerPolicyNote: dto.sellerPolicyNote ?? undefined,
    state: mapReturnWindowState(dto),
  };
}
