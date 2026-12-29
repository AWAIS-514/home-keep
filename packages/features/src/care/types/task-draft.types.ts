/** Value of the repeat choice that lets the person type a number of days. */
export const CUSTOM_REPEAT = 'custom';

const REPEAT_DAYS = [7, 14, 30, 60, 90, 180, 365];

export const REPEAT_OPTIONS = [
  { value: '', label: 'Does not repeat' },
  ...REPEAT_DAYS.map((days) => ({ value: String(days), label: `Every ${days} days` })),
  { value: CUSTOM_REPEAT, label: 'Another number of days' },
];

export const REPEAT_DAY_CHOICES: readonly number[] = REPEAT_DAYS;

export interface TaskDraftFields {
  applianceId: string;
  title: string;
  description: string;
  dueDate: string;
  estimate: string;
  repeat: string;
  customDays: string;
}
