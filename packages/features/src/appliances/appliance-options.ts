import type { ApplianceStatus, CoverageState, ReturnWindowState } from '@homekeep/shared';

export const CATEGORY_SUGGESTIONS = [
  'Air Conditioner',
  'Dishwasher',
  'Dryer',
  'Freezer',
  'Laundry',
  'Kitchen',
  'Microwave',
  'Oven',
  'Refrigerator',
  'Television',
  'Vacuum Cleaner',
  'Washing Machine',
  'Water Heater',
] as const;

export const ROOM_SUGGESTIONS = [
  'Kitchen',
  'Utility Room',
  'Living Room',
  'Bedroom',
  'Bathroom',
  'Garage',
  'Basement',
] as const;

export const STATUS_OPTIONS: readonly { value: ApplianceStatus; label: string }[] = [
  { value: 'active', label: 'In use' },
  { value: 'stored', label: 'Stored' },
  { value: 'sold', label: 'Sold' },
  { value: 'donated', label: 'Donated' },
  { value: 'disposed', label: 'Disposed' },
];

export const STATUS_LABELS = Object.fromEntries(
  STATUS_OPTIONS.map((option) => [option.value, option.label]),
) as Readonly<Record<ApplianceStatus, string>>;

export const COVERAGE_STATE_LABELS: Readonly<Record<CoverageState, string>> = {
  active: 'Active',
  expiring_soon: 'Expiring soon',
  expired: 'Expired',
};

export const RETURN_STATE_LABELS: Readonly<Record<ReturnWindowState, string>> = {
  open: 'Open',
  closing_soon: 'Closing soon',
  closed: 'Closed',
};
