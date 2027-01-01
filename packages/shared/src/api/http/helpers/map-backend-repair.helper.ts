import type { Repair, RepairStatus } from '../../schemas';
import type { BackendRepairDto } from '../types';
import { toIsoDateOnly } from './to-iso-date.helper';

function mapRepairStatus(status: BackendRepairDto['status']): RepairStatus {
  switch (status) {
    case 'planned':
      return 'reported';
    case 'scheduled':
    case 'in_progress':
      return 'investigating';
    case 'awaiting_technician':
      return 'awaiting_technician';
    case 'awaiting_parts':
      return 'awaiting_parts';
    case 'completed':
      return 'repaired';
    case 'cancelled':
      return 'closed';
  }
}

function toNumber(val: string | number | null | undefined): number {
  if (val === null || val === undefined) return 0;
  const parsed = typeof val === 'number' ? val : Number(val);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

export function mapBackendRepair(dto: BackendRepairDto, createdBy?: string): Repair {
  const labourCost = toNumber(dto.labourCost);
  const partsCost = toNumber(dto.partsCost);
  const totalCost = toNumber(dto.totalCost) || labourCost + partsCost;
  const remainder = Math.max(0, Number((totalCost - labourCost - partsCost).toFixed(2)));

  return {
    id: dto.id,
    ...(createdBy ? { createdBy } : {}),
    applianceId: dto.applianceId,
    ...(dto.issueId ? { issueId: dto.issueId } : {}),
    ...(dto.outcome ? { problem: dto.outcome } : {}),
    technicianName: dto.technicianName ?? '',
    ...(dto.technicianPhone ? { technicianContact: dto.technicianPhone } : {}),
    visitDate: toIsoDateOnly(dto.repairDate) ?? dto.repairDate,
    diagnosis: dto.diagnosis ?? '',
    labourCost,
    partsCost,
    ...(remainder > 0 ? { otherCost: remainder } : {}),
    totalCost,
    currency: dto.currency || 'USD',
    replacedComponents: (dto.replacedParts ?? []).map((p) => p.name),
    status: mapRepairStatus(dto.status),
    ...(dto.notes ? { notes: dto.notes } : {}),
  };
}
