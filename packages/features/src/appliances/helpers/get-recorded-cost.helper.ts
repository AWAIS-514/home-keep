import {
  type Appliance,
  formatSpendTotals,
  type SpendRecords,
  summarizeSpend,
} from '@homekeep/shared';

/** Purchase, repairs and maintenance of one appliance. Currencies are not added together. */
export function getRecordedCost(appliance: Appliance, records: SpendRecords): string {
  const { repairs, maintenance, purchases } = records;
  return formatSpendTotals(
    summarizeSpend([appliance], repairs, maintenance, purchases, false),
    appliance.currency,
  );
}
