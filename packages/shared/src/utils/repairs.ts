import type { Repair } from '../api/schemas';

export const isOpenRepair = (repair: Repair): boolean =>
  repair.status !== 'repaired' && repair.status !== 'closed';

/** Repairs saved before the problem had its own field are named by their diagnosis. */
export const getRepairTitle = (repair: Repair): string =>
  repair.problem || repair.diagnosis || 'Repair';

export function calculateRepairTotal(costs: {
  labourCost: number;
  partsCost: number;
  otherCost?: number;
}): number {
  // Removes binary rounding noise such as 0.1 + 0.2.
  return Number((costs.labourCost + costs.partsCost + (costs.otherCost ?? 0)).toFixed(4));
}
