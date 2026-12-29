import { useState } from 'react';

import {
  getDaysRemaining,
  type HomeKeepServices,
  useAuthStore,
  useHomeKeepDataStore,
} from '@homekeep/shared';

import type { ServiceRun } from '../../service-run.types';

export function useDashboard(services: HomeKeepServices, run: ServiceRun) {
  const user = useAuthStore((s) => s.user);
  const appliances = useHomeKeepDataStore((s) => s.appliances);
  const repairs = useHomeKeepDataStore((s) => s.repairs);
  const maintenance = useHomeKeepDataStore((s) => s.maintenance);
  const householdName = useHomeKeepDataStore((s) => s.householdName);
  const reminders = useHomeKeepDataStore((s) => s.reminders);
  const activities = useHomeKeepDataStore((s) => s.activities);

  const [reminderNotice, setReminderNotice] = useState('');

  const activeWarranties = appliances.filter(
    (a) => a.warranty && a.warranty.state !== 'expired',
  ).length;
  const upcomingDeadlinesCount = appliances.filter(
    (a) =>
      a.returnWindow?.state === 'closing_soon' ||
      a.returnWindow?.state === 'open' ||
      a.warranty?.state === 'expiring_soon',
  ).length;
  const pendingRepairsCount = repairs.filter(
    (r) => r.status !== 'repaired' && r.status !== 'closed',
  ).length;
  const upcomingCareCount = maintenance.filter((m) => m.status === 'upcoming').length;

  const completedCount = maintenance.filter((m) => m.status === 'completed').length;
  const carePct = maintenance.length
    ? Math.min(100, Math.round(72 + (completedCount / maintenance.length) * 28))
    : 88;
  const circumference = 2 * Math.PI * 30;
  const dashOffset = circumference - (circumference * carePct) / 100;

  const closingReturn = appliances.find((a) => a.returnWindow?.state === 'closing_soon');
  const closingDays = closingReturn?.returnWindow
    ? Math.max(0, getDaysRemaining(closingReturn.returnWindow.deadlineDate))
    : 0;
  const spotlight = appliances[1] ?? appliances[0];

  const purchasesTotal = appliances.reduce((s, a) => s + (a.purchasePrice ?? 0), 0);
  const repairsTotal = repairs.reduce((s, r) => s + r.totalCost, 0);
  const careTotal = maintenance
    .filter((m) => m.status === 'completed')
    .reduce((s, m) => s + m.estimatedCost, 0);

  const handleTestReminder = () => {
    void run(async () => {
      await services.reminders.sendTest();
      setReminderNotice('Test reminder delivered.');
    });
  };

  return {
    firstName: user?.name.split(' ')[0] ?? 'there',
    householdName,
    alertsEnabled: user?.notifInApp ?? true,
    appliancesCount: appliances.length,
    activeWarranties,
    upcomingDeadlinesCount,
    pendingRepairsCount,
    upcomingCareCount,
    carePct,
    circumference,
    dashOffset,
    closingReturn,
    closingDays,
    spotlight,
    reminders: reminders.slice(0, 4),
    activities: activities.slice(0, 5),
    reminderNotice,
    handleTestReminder,
    summary: {
      currency: user?.preferredCurrency ?? 'USD',
      grandTotal: purchasesTotal + repairsTotal + careTotal,
    },
  };
}
