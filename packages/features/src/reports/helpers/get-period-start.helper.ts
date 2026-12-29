import { addDays, getTodayIso } from '@homekeep/shared';

import type { Period } from '../types/report-period.types';

export function getPeriodStart(period: Period): string {
  const today = getTodayIso();
  if (period === 'year') return `${today.slice(0, 4)}-01-01`;
  if (period === '12-months') return addDays(today, -365);
  return period === '30-days' ? addDays(today, -30) : '';
}
