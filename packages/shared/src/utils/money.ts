import { getRegionLocale } from './region';

export function formatCurrency(amount: number, currency: string = 'USD'): string {
  try {
    return new Intl.NumberFormat(getRegionLocale(), {
      style: 'currency',
      currency,
      maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

export function calculateProductOwnershipCost(
  purchasePrice: number = 0,
  repairTotals: number[] = [],
  maintenanceTotals: number[] = [],
): number {
  const repairs = repairTotals.reduce((sum, n) => sum + n, 0);
  const maintenance = maintenanceTotals.reduce((sum, n) => sum + n, 0);
  return purchasePrice + repairs + maintenance;
}

/** Reads a typed amount such as "1,199.50". Anything unclear becomes NaN, which validation rejects. */
export function parseAmount(text: string): number {
  const clean = text.trim();
  if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(clean)) return Number(clean.replace(/,/g, ''));
  return /^\d*\.?\d+$/.test(clean) ? Number(clean) : Number.NaN;
}
