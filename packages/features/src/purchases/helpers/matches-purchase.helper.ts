import { getPurchaseItems, type Purchase } from '@homekeep/shared';

export function matchesPurchase(purchase: Purchase, query: string): boolean {
  const needle = query.trim().toLowerCase();
  const items = getPurchaseItems(purchase).flatMap((i) => [i.name, i.brand, i.model]);
  return [purchase.seller, purchase.orderReference, ...items]
    .join(' ')
    .toLowerCase()
    .includes(needle);
}
