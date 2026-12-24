import type { Deadline } from '@homekeep/shared';

export const DEADLINE_TYPE_LABELS: Readonly<Record<Deadline['recordType'], string>> = {
  return_window: 'Return deadline',
  warranty: 'Warranty end',
  maintenance: 'Maintenance',
};

export function describeDaysLeft(days: number): string {
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  if (days > 1) return `${days} days left`;
  return days === -1 ? '1 day ago' : `${-days} days ago`;
}
