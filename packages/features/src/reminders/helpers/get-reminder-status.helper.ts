import type { ReminderItem } from '@homekeep/shared';

import { describeLeadDays } from './describe-lead-days.helper';

export function getReminderStatus(reminder: ReminderItem): string {
  if (reminder.sent) return 'Sent';
  if (reminder.channel === 'email') return 'Waiting for email';
  return describeLeadDays(reminder.leadDays);
}
