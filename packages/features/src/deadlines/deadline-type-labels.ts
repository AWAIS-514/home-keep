import type { Deadline } from '@homekeep/shared';

export const DEADLINE_TYPE_LABELS: Readonly<Record<Deadline['recordType'], string>> = {
  return_window: 'Return deadline',
  warranty: 'Warranty end',
  maintenance: 'Maintenance',
};
