import { useMemo, useState } from 'react';

import { getDaysRemaining, getDeadlines, isOwned, useHomeKeepDataStore } from '@homekeep/shared';

import type { CoverageFilter } from './types/coverage-filter.types';

export function useWarrantiesView() {
  const appliances = useHomeKeepDataStore((s) => s.appliances);
  const purchases = useHomeKeepDataStore((s) => s.purchases);
  const maintenance = useHomeKeepDataStore((s) => s.maintenance);
  const [filter, setFilter] = useState<CoverageFilter>('all');

  const deadlines = useMemo(
    () =>
      getDeadlines({ appliances, purchases, maintenance }).filter(
        (d) => d.recordType !== 'maintenance',
      ),
    [appliances, purchases, maintenance],
  );
  const visible = deadlines.filter((d) => filter === 'all' || d.recordType === filter);

  return {
    hasDeadlines: deadlines.length > 0,
    filter,
    setFilter,
    coming: visible.filter((d) => getDaysRemaining(d.date) >= 0),
    ended: visible.filter((d) => getDaysRemaining(d.date) < 0).reverse(),
    withoutWarranty: appliances.filter((a) => isOwned(a) && !a.warranty),
  };
}
