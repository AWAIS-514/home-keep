import type { Appliance } from '@homekeep/shared';

export type ApplianceIconName =
  'droplet' | 'fridge' | 'washer' | 'oven' | 'air' | 'tv' | 'appliance';

// Checked in order, so a dishwasher is not taken for a washing machine.
const ICON_RULES: readonly (readonly [pattern: RegExp, icon: ApplianceIconName])[] = [
  [/dishwasher|water heater|boiler/i, 'droplet'],
  [/fridge|refrigerator|freezer/i, 'fridge'],
  [/wash|laundry|dryer/i, 'washer'],
  [/oven|microwave|stove|cooker/i, 'oven'],
  [/air|hvac|fan|vacuum/i, 'air'],
  [/tv|television/i, 'tv'],
];

export function getApplianceIcon({ name, category }: Appliance): ApplianceIconName {
  return ICON_RULES.find(([pattern]) => pattern.test(`${name} ${category}`))?.[1] ?? 'appliance';
}
