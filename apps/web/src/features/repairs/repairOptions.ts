import { isOpenRepair, type Repair, type RepairStatus } from '@homekeep/shared';

export const REPAIR_STATUS_OPTIONS: readonly { value: RepairStatus; label: string }[] = [
  { value: 'reported', label: 'Reported' },
  { value: 'investigating', label: 'Investigating' },
  { value: 'awaiting_technician', label: 'Waiting for technician' },
  { value: 'awaiting_parts', label: 'Waiting for parts' },
  { value: 'repaired', label: 'Repaired' },
  { value: 'closed', label: 'Closed without repair' },
];

export const REPAIR_STATUS_LABELS = Object.fromEntries(
  REPAIR_STATUS_OPTIONS.map((option) => [option.value, option.label]),
) as Readonly<Record<RepairStatus, string>>;

export function getRepairTone(repair: Repair): 'copper' | 'sage' | 'neutral' {
  if (isOpenRepair(repair)) return 'copper';
  return repair.status === 'repaired' ? 'sage' : 'neutral';
}

export const ISSUES_PATH = '/repairs?view=issues';
