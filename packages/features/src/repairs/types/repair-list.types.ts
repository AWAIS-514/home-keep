import type { Repair } from '@homekeep/shared';

export interface RepairListProps {
  repairs: readonly Repair[];
  showAppliance?: boolean;
}

export type RepairStateFilter = 'all' | 'open' | 'done';
