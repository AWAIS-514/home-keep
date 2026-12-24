import type { Appliance, MaintenanceTask, Purchase, Repair } from '../api/schemas';
import { getMaintenanceCost } from './maintenance';
import { formatCurrency } from './money';
import { getApplianceCosts, getUnlinkedAmount } from './purchases';
import { getRepairTitle } from './repairs';

export type SpendKind = 'purchases' | 'repairs' | 'maintenance';

export interface SpendTotals {
  currency: string;
  purchases: number;
  repairs: number;
  maintenance: number;
  total: number;
}

/** One recorded amount. Every total in a report is a sum of these. */
export interface SpendEntry {
  id: string;
  kind: SpendKind;
  /** Missing when an appliance only has a price, without a purchase date. */
  date?: string;
  /** The appliance, or the purchase when nothing is linked. */
  item: string;
  category: string;
  detail: string;
  currency: string;
  amount: number;
  /** Set when a report covers more than one household. */
  household?: string;
}

export interface SpendFilters {
  from?: string;
  to?: string;
  category?: string;
  currency?: string;
}

export interface SpendRecords {
  appliances: Appliance[];
  purchases: Purchase[];
  repairs: Repair[];
  maintenance: MaintenanceTask[];
}

export const UNLINKED_CATEGORY = 'Not linked to an appliance';

export function getSpendEntries({
  appliances,
  purchases,
  repairs,
  maintenance,
}: SpendRecords): SpendEntry[] {
  const byId = new Map(appliances.map((a) => [a.id, a]));
  const entries: SpendEntry[] = appliances.flatMap((appliance) =>
    getApplianceCosts(appliance, purchases).map((cost, index) => ({
      id: `${appliance.id}-cost-${index}`,
      kind: 'purchases' as const,
      date: cost.date,
      item: appliance.name,
      category: appliance.category,
      detail: cost.seller ? `Bought from ${cost.seller}` : 'Price on the appliance',
      currency: cost.currency,
      amount: cost.amount,
    })),
  );
  purchases.forEach((purchase) =>
    entries.push({
      id: purchase.id,
      kind: 'purchases',
      date: purchase.purchaseDate,
      item: purchase.linkedApplianceIds.some((id) => byId.has(id))
        ? `Other items and charges: ${purchase.productName}`
        : purchase.productName,
      category: UNLINKED_CATEGORY,
      detail: `Bought from ${purchase.seller}`,
      currency: purchase.currency,
      amount: getUnlinkedAmount(purchase, appliances),
    }),
  );
  repairs.forEach((repair) => {
    const appliance = byId.get(repair.applianceId);
    if (!appliance) return;
    entries.push({
      id: repair.id,
      kind: 'repairs',
      date: repair.visitDate,
      item: appliance.name,
      category: appliance.category,
      detail: getRepairTitle(repair),
      currency: repair.currency,
      amount: repair.totalCost,
    });
  });
  maintenance.forEach((task) => {
    const appliance = byId.get(task.applianceId);
    if (!appliance) return;
    entries.push({
      id: task.id,
      kind: 'maintenance',
      date: task.finishedDate ?? task.dueDate,
      item: appliance.name,
      category: appliance.category,
      detail: task.title,
      currency: task.currency,
      amount: getMaintenanceCost(task),
    });
  });
  return entries
    .filter((entry) => entry.amount !== 0)
    .sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));
}

/** Both dates count. Something without a date is left out as soon as a period is chosen. */
export function filterSpendEntries<
  T extends { date?: string; category?: string; currency?: string },
>(entries: readonly T[], { from, to, category, currency }: SpendFilters): T[] {
  return entries.filter(
    (entry) =>
      (!category || entry.category === category) &&
      (!currency || entry.currency === currency) &&
      (!from || (entry.date !== undefined && entry.date >= from)) &&
      (!to || (entry.date !== undefined && entry.date <= to)),
  );
}

// Amounts in different currencies are never added together.
export function totalSpend(entries: readonly SpendEntry[]): SpendTotals[] {
  const totals = new Map<string, SpendTotals>();
  entries.forEach(({ currency, kind, amount }) => {
    const row = totals.get(currency) ?? {
      currency,
      purchases: 0,
      repairs: 0,
      maintenance: 0,
      total: 0,
    };
    row[kind] += amount;
    row.total += amount;
    totals.set(currency, row);
  });
  return [...totals.values()].sort((a, b) => a.currency.localeCompare(b.currency));
}

/** What each product has cost so far, the most expensive first within a currency. */
export function totalSpendByItem(
  entries: readonly SpendEntry[],
): (SpendTotals & { item: string; category: string })[] {
  const groups = new Map<string, SpendEntry[]>();
  entries.forEach((entry) => {
    const key = JSON.stringify([entry.category, entry.item]);
    groups.set(key, [...(groups.get(key) ?? []), entry]);
  });
  return [...groups.values()]
    .flatMap((group) =>
      totalSpend(group).map((totals) => ({
        ...totals,
        item: group[0]?.item ?? '',
        category: group[0]?.category ?? '',
      })),
    )
    .sort((a, b) => a.currency.localeCompare(b.currency) || b.total - a.total);
}

export function summarizeSpend(
  appliances: Appliance[],
  repairs: Repair[],
  maintenance: MaintenanceTask[],
  purchases: Purchase[] = [],
  /** Off when only some appliances are shown, so other purchases do not leak in. */
  includeUnlinked: boolean = true,
): SpendTotals[] {
  const entries = getSpendEntries({ appliances, purchases, repairs, maintenance });
  return totalSpend(
    includeUnlinked ? entries : entries.filter((e) => e.category !== UNLINKED_CATEGORY),
  );
}

export function formatSpendTotals(totals: SpendTotals[], emptyCurrency: string = 'USD'): string {
  if (totals.length === 0) return formatCurrency(0, emptyCurrency);
  return totals.map((t) => formatCurrency(t.total, t.currency)).join(' + ');
}
