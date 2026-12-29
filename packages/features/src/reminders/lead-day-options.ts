import { describeLeadDays } from './helpers/describe-lead-days.helper';

export const LEAD_DAY_OPTIONS = [1, 3, 7, 14, 30].map((days) => ({
  value: String(days),
  label: describeLeadDays(days),
}));
