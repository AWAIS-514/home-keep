import type { MaintenanceStatus, MaintenanceTask } from '../../schemas';
import type { BackendMaintenanceTaskDto } from '../types';
import { toIsoDateOnly } from './to-iso-date.helper';

function mapMaintenanceStatus(
  status: BackendMaintenanceTaskDto['status'],
): MaintenanceStatus {
  switch (status) {
    case 'pending':
      return 'upcoming';
    case 'completed':
      return 'completed';
    case 'skipped':
    case 'cancelled':
      return 'skipped';
  }
}

function toOptionalNumber(val: string | number | null | undefined): number | undefined {
  if (val === null || val === undefined) return undefined;
  const parsed = typeof val === 'number' ? val : Number(val);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
}

export function mapBackendMaintenanceTask(
  dto: BackendMaintenanceTaskDto,
  options?: { applianceName?: string; createdBy?: string },
): MaintenanceTask {
  return {
    id: dto.id,
    ...(options?.createdBy ? { createdBy: options.createdBy } : {}),
    applianceId: dto.applianceId,
    applianceName: options?.applianceName ?? 'Appliance',
    title: dto.title,
    ...(dto.notes ? { description: dto.notes, notes: dto.notes } : {}),
    dueDate: toIsoDateOnly(dto.dueAt) ?? dto.dueAt,
    ...(dto.intervalDays ? { repeatIntervalDays: dto.intervalDays } : {}),
    status: mapMaintenanceStatus(dto.status),
    ...(dto.completedAt ? { finishedDate: toIsoDateOnly(dto.completedAt) } : {}),
    estimatedCost: toOptionalNumber(dto.estimatedCost) ?? 0,
    ...(toOptionalNumber(dto.actualCost) !== undefined
      ? { actualCost: toOptionalNumber(dto.actualCost) }
      : {}),
    currency: dto.currency || 'USD',
  };
}
