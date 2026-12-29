import { isOpenRepair, type Repair } from '@homekeep/shared';

export function getRepairTone(repair: Repair): 'copper' | 'sage' | 'neutral' {
  if (isOpenRepair(repair)) return 'copper';
  return repair.status === 'repaired' ? 'sage' : 'neutral';
}
