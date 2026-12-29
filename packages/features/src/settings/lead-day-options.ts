export const LEAD_DAY_OPTIONS = [1, 3, 7, 14, 30].map((days) => ({
  value: String(days),
  label: `${days} ${days === 1 ? 'day' : 'days'} before`,
}));
