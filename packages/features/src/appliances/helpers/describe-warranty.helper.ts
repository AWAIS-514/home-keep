import {
  describeDaysLeft,
  getDaysRemaining,
  getElapsedPercent,
  type Warranty,
} from '@homekeep/shared';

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
