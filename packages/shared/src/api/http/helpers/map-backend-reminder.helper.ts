import type { ReminderItem } from '../../schemas';
import type { BackendReminderDto } from '../types';
import { toIsoDateOnly } from './to-iso-date.helper';

function mapRecordType(type: BackendReminderDto['type']): ReminderItem['recordType'] {
  if (type === 'warranty_expiry') return 'warranty';
  if (type === 'return_deadline') return 'return_window';
  return 'maintenance';
}

export function mapBackendReminder(dto: BackendReminderDto): ReminderItem {
  return {
    id: dto.id,
    recordType: mapRecordType(dto.type),
    applianceId: dto.applianceId ?? undefined,
    title: dto.title,
    targetDate: toIsoDateOnly(dto.scheduledFor) ?? dto.scheduledFor,
    leadDays: 0,
    channel: dto.channel === 'email' ? 'email' : 'in_app',
    sent: dto.status === 'sent',
    isOff: dto.status === 'cancelled',
  };
}
