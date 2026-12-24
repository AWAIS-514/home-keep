import { useMemo, useState } from 'react';
import Share from 'react-native-share';

import { useAuthStore, useHomeKeepDataStore } from '@homekeep/shared';

export function useReports() {
  const { appliances = [], repairs = [], maintenance = [] } = useHomeKeepDataStore();
  const preferredCurrency = useAuthStore((s) => s.user?.preferredCurrency ?? 'USD');

  const [categoryFilter, setCategoryFilter] = useState('All');
  const [currency, setCurrency] = useState(preferredCurrency);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(appliances.map((a) => a.category)))],
    [appliances],
  );

  const filteredAppliances = useMemo(
    () =>
      appliances.filter((a) => categoryFilter === 'All' || a.category === categoryFilter),
    [appliances, categoryFilter],
  );

  const breakdown = useMemo(
    () =>
      filteredAppliances.map((app) => {
        const purchase = app.purchasePrice ?? 0;
        const appRepairs = repairs
          .filter((r) => r.applianceId === app.id)
          .reduce((s, r) => s + r.totalCost, 0);
        const appCare = maintenance
          .filter((m) => m.applianceId === app.id && m.status === 'completed')
          .reduce((s, m) => s + m.estimatedCost, 0);
        return {
          id: app.id,
          name: app.name,
          brand: app.brand,
          purchase,
          repairs: appRepairs,
          care: appCare,
          total: purchase + appRepairs + appCare,
        };
      }),
    [filteredAppliances, maintenance, repairs],
  );

  const purchasesTotal = breakdown.reduce((s, b) => s + b.purchase, 0);
  const repairsTotal = breakdown.reduce((s, b) => s + b.repairs, 0);
  const maintenanceTotal = breakdown.reduce((s, b) => s + b.care, 0);
  const grandTotal = purchasesTotal + repairsTotal + maintenanceTotal;

  const handleExportCsv = async () => {
    const rows = [
      'Appliance,Brand,Purchase,Repairs,Care,Total,Currency',
      ...breakdown.map(
        (b) => `"${b.name}","${b.brand}",${b.purchase},${b.repairs},${b.care},${b.total},${currency}`,
      ),
    ].join('\n');

    await Share.open({
      title: 'HomeKeep Ownership Cost CSV',
      message: rows,
    }).catch(() => undefined);
  };

  return {
    categories,
    categoryFilter,
    setCategoryFilter,
    currency,
    setCurrency,
    breakdown,
    purchasesTotal,
    repairsTotal,
    maintenanceTotal,
    grandTotal,
    handleExportCsv,
  };
}
