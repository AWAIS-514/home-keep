import { useState } from 'react';

import { type HomeKeepServices, useHomeKeepDataStore } from '@homekeep/shared';

import type { ServiceRun } from '../../service-run.types';
import type { MobilePurchaseFilter, PurchaseSort } from '../types/purchase-list.types';

export function useReceiptsList(services: HomeKeepServices, run: ServiceRun) {
  const purchases = useHomeKeepDataStore((s) => s.purchases);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<MobilePurchaseFilter>('all');
  const [sortBy, setSortBy] = useState<PurchaseSort>('newest');

  const visiblePurchases = purchases
    .filter((p) =>
      filterMode === 'all' ? true : filterMode === 'archived' ? p.archived : !p.archived,
    )
    .filter((p) => {
      const q = searchQuery.trim().toLowerCase();
      if (!q) return true;
      return (
        p.productName.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.seller.toLowerCase().includes(q) ||
        (p.orderReference ?? '').toLowerCase().includes(q)
      );
    })
    .sort((a, b) =>
      sortBy === 'highest' ? b.price - a.price : b.purchaseDate.localeCompare(a.purchaseDate),
    );

  const archivePurchase = (id: string) => {
    void run(() => services.purchases.archive(id));
  };

  return {
    visiblePurchases,
    searchQuery,
    setSearchQuery,
    filterMode,
    setFilterMode,
    sortBy,
    setSortBy,
    archivePurchase,
  };
}
