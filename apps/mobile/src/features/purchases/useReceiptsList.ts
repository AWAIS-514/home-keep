import { useState } from 'react';

import { useHomeKeepDataStore } from '@homekeep/shared';

import type { PurchaseFilter, PurchaseSort } from './purchases.types';

export function useReceiptsList() {
  const { purchases, archivePurchase } = useHomeKeepDataStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<PurchaseFilter>('all');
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
      sortBy === 'highest'
        ? b.price - a.price
        : b.purchaseDate.localeCompare(a.purchaseDate),
    );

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
