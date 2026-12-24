export const describeLeadDays = (days: number): string =>
  days === 1 ? '1 day before' : `${days} days before`;

export const LEAD_DAY_OPTIONS = [1, 3, 7, 14, 30].map((days) => ({
  value: String(days),
  label: describeLeadDays(days),
}));
