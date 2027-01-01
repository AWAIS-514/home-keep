import type { NotificationItem } from '../../schemas';
import type { BackendReminderDto } from '../types';

export function mapBackendNotification(dto: BackendReminderDto): NotificationItem {
  return {
    id: dto.id,
    title: dto.title,
    body: dto.message ?? dto.title,
    targetPath: dto.applianceId ? `/appliances/${dto.applianceId}` : '/reminders',
    createdAt: dto.sentAt ?? dto.createdAt,
    read: Boolean(dto.readAt),
  };
}
