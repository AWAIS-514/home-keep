import {
  formatSpendTotals,
  getDaysRemaining,
  getDeadlines,
  isOpenRepair,
  isOwned,
  summarizeSpend,
  useAuthStore,
  useHomeKeepDataStore,
} from '@homekeep/shared';

import type { HomeStat } from './types/home-stat.types';
import { SOON_DAYS } from './types/soon-days';

export function useHomeView() {
  const preferredCurrency = useAuthStore((s) => s.user?.preferredCurrency);
  const householdName = useHomeKeepDataStore((s) => s.householdName);
  const appliances = useHomeKeepDataStore((s) => s.appliances);
  const purchases = useHomeKeepDataStore((s) => s.purchases);
  const repairs = useHomeKeepDataStore((s) => s.repairs);
  const maintenance = useHomeKeepDataStore((s) => s.maintenance);
  const issues = useHomeKeepDataStore((s) => s.issues);
  const activities = useHomeKeepDataStore((s) => s.activities);

  const owned = appliances.filter(isOwned);
  const deadlines = getDeadlines({ appliances, purchases, maintenance });
  const openDeadlines = deadlines.filter(
    (d) => d.recordType === 'maintenance' || getDaysRemaining(d.date) >= 0,
  );
  const openRepairs = repairs.filter(isOpenRepair);
  const openIssues = issues.filter((issue) => issue.status !== 'resolved');
  const covered = owned.filter((a) => a.warranty && a.warranty.state !== 'expired');
  const endingSoon = covered.filter((a) => a.warranty?.state === 'expiring_soon');
  const openTasks = deadlines.filter((d) => d.recordType === 'maintenance');
  const rooms = new Set(owned.map((a) => a.roomLocation));

  return {
    householdName,
    isEmpty: appliances.length === 0 && purchases.length === 0,
    stats: [
      {
        label: 'Appliances',
        value: String(owned.length),
        detail: `In ${rooms.size} ${rooms.size === 1 ? 'room' : 'rooms'}`,
        icon: 'appliance',
        tone: 'copper',
        path: '/appliances',
      },
      {
        label: 'Active warranties',
        value: String(covered.length),
        detail: endingSoon.length ? `${endingSoon.length} ending soon` : 'None ending soon',
        icon: 'shield',
        tone: 'sage',
        path: '/warranties',
      },
      {
        label: 'Open maintenance tasks',
        value: String(openTasks.length),
        detail: `${openRepairs.length} open repairs • ${openIssues.length} open issues`,
        icon: 'wrench',
        tone: 'copper',
        path: '/care',
      },
      {
        label: 'Recorded Home Spend',
        value: formatSpendTotals(
          summarizeSpend(appliances, repairs, maintenance, purchases),
          preferredCurrency,
        ),
        detail: 'Purchases, repairs and care',
        icon: 'chart',
        tone: 'neutral',
        path: '/reports',
      },
    ] satisfies HomeStat[],
    deadlinesSoon: openDeadlines.filter((d) => getDaysRemaining(d.date) <= SOON_DAYS).length,
    nextDeadlines: openDeadlines.slice(0, 5),
    recentAppliances: owned.slice(0, 5),
    recentRepairs: [...repairs].sort((a, b) => b.visitDate.localeCompare(a.visitDate)).slice(0, 4),
    recentPurchases: purchases
      .filter((p) => !p.archived)
      .sort((a, b) => b.purchaseDate.localeCompare(a.purchaseDate))
      .slice(0, 4),
    activities: activities.slice(0, 5),
  };
}
