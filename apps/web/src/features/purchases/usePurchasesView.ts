import { useState } from 'react';

import { getPurchaseItems, type Purchase, useHomeKeepDataStore } from '@homekeep/shared';

import type { TableSort } from '../../components';
import { showToast } from '../../core/feedback';
import { downloadCsv } from '../../core/files';

export type PurchaseFilter = 'active' | 'archived';

const COMPARE: Readonly<Record<string, (a: Purchase, b: Purchase) => number>> = {
  item: (a, b) => a.productName.localeCompare(b.productName),
  seller: (a, b) => a.seller.localeCompare(b.seller),
  date: (a, b) => a.purchaseDate.localeCompare(b.purchaseDate),
  // Amounts are compared inside one currency only, because nothing is converted.
  total: (a, b) => a.currency.localeCompare(b.currency) || a.price - b.price,
};

export function matchesPurchase(purchase: Purchase, query: string): boolean {
  const needle = query.trim().toLowerCase();
  const items = getPurchaseItems(purchase).flatMap((i) => [i.name, i.brand, i.model]);
  return [purchase.seller, purchase.orderReference, ...items]
    .join(' ')
    .toLowerCase()
    .includes(needle);
}

export function usePurchasesView() {
  const { purchases, appliances } = useHomeKeepDataStore();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<PurchaseFilter>('active');
  const [sort, setSort] = useState<TableSort>({ key: 'date', direction: 'descending' });

  const direction = sort.direction === 'ascending' ? 1 : -1;
  const visible = purchases
    .filter((p) => p.archived === (filter === 'archived') && matchesPurchase(p, query))
    .sort((a, b) => direction * (COMPARE[sort.key]?.(a, b) ?? 0));

  const handleExport = () => {
    const fileName = 'homekeep-purchases.csv';
    downloadCsv(fileName, [
      [
        'Purchase',
        'Date',
        'Seller',
        'Order',
        'Item',
        'Brand',
        'Model',
        'Quantity',
        'Unit price',
      ].concat(['Extra charges', 'Discount', 'Purchase total', 'Currency', 'Appliance']),
      ...visible.flatMap((p) =>
        getPurchaseItems(p).map((item, index) => [
          p.id,
          p.purchaseDate,
          p.seller,
          p.orderReference,
          item.name,
          item.brand,
          item.model,
          item.quantity,
          item.unitPrice,
          // Whole-purchase amounts appear on its first line only, so a column can be added up.
          index === 0 ? (p.extraCharges ?? 0) : undefined,
          index === 0 ? (p.discount ?? 0) : undefined,
          index === 0 ? p.price : undefined,
          p.currency,
          appliances.find((a) => a.id === item.applianceId)?.name,
        ]),
      ),
    ]);
    showToast(`Downloaded ${fileName}`);
  };

  return {
    hasPurchases: purchases.length > 0,
    visible,
    query,
    setQuery,
    filter,
    setFilter,
    sort,
    setSort,
    handleExport,
  };
}
