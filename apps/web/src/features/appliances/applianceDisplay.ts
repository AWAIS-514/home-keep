import {
  type Appliance,
  formatSpendTotals,
  getDaysRemaining,
  getElapsedPercent,
  type SpendRecords,
  summarizeSpend,
  type Warranty,
} from '@homekeep/shared';

import type { IconName } from '../../components';
import { describeDaysLeft } from '../deadlines/deadlineLabels';

// Checked in order, so a dishwasher is not taken for a washing machine.
const ICON_RULES: readonly (readonly [pattern: RegExp, icon: IconName])[] = [
  [/dishwasher|water heater|boiler/i, 'droplet'],
  [/fridge|refrigerator|freezer/i, 'fridge'],
  [/wash|laundry|dryer/i, 'washer'],
  [/oven|microwave|stove|cooker/i, 'oven'],
  [/air|hvac|fan|vacuum/i, 'air'],
  [/tv|television/i, 'tv'],
];

export function getApplianceIcon({ name, category }: Appliance): IconName {
  return ICON_RULES.find(([pattern]) => pattern.test(`${name} ${category}`))?.[1] ?? 'appliance';
}

const DAYS_PER_MONTH = 30.4;

export function describeWarranty(warranty: Warranty): {
  timeLeft: string;
  percentLeft: number;
  tone: 'copper' | 'sage';
} {
  const days = getDaysRemaining(warranty.endDate);
  const percentLeft = 100 - getElapsedPercent(warranty.startDate, warranty.endDate);
  return {
    timeLeft:
      warranty.state === 'expired'
        ? 'Expired'
        : days > 60
          ? `${Math.round(days / DAYS_PER_MONTH)} months left`
          : describeDaysLeft(days),
    percentLeft,
    tone: warranty.state === 'active' ? 'sage' : 'copper',
  };
}

/** Purchase, repairs and maintenance of one appliance. Currencies are not added together. */
export function getRecordedCost(appliance: Appliance, records: SpendRecords): string {
  const { repairs, maintenance, purchases } = records;
  return formatSpendTotals(
    summarizeSpend([appliance], repairs, maintenance, purchases, false),
    appliance.currency,
  );
}
