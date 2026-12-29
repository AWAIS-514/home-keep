import { useState } from 'react';

import { getPurchaseItems, type Purchase, useHomeKeepDataStore } from '@homekeep/shared';

import { matchesPurchase } from './helpers/matches-purchase.helper';
import type { PurchaseFilter, PurchaseTableSort } from './types/purchase-form.types';
import { usePurchasesWebChrome } from './components/web-chrome';

const COMPARE: Readonly<Record<string, (a: Purchase, b: Purchase) => number>> = {
  item: (a, b) => a.productName.localeCompare(b.productName),
  seller: (a, b) => a.seller.localeCompare(b.seller),
  date: (a, b) => a.purchaseDate.localeCompare(b.purchaseDate),
  // Amounts are compared inside one currency only, because nothing is converted.
  total: (a, b) => a.currency.localeCompare(b.currency) || a.price - b.price,
};

export function usePurchasesView() {
  const { downloadCsv, showToast } = usePurchasesWebChrome();
  const purchases = useHomeKeepDataStore((s) => s.purchases);
  const appliances = useHomeKeepDataStore((s) => s.appliances);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<PurchaseFilter>('active');
  const [sort, setSort] = useState<PurchaseTableSort>({ key: 'date', direction: 'descending' });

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
