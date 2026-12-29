import type { ReminderItem } from '@homekeep/shared';

export const DEADLINE_TYPE_LABELS: Readonly<Record<ReminderItem['recordType'], string>> = {
  return_window: 'Return deadline',
  warranty: 'Warranty end',
  maintenance: 'Maintenance',
};
