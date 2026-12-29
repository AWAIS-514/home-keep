import type { Appliance, ReminderItem, Workspace } from '../api/schemas';
import { isOpenTask } from './maintenance';
import { getPurchaseReturn } from './purchases';

export interface Deadline {
  /** Stays the same while the record exists, even when its date changes. */
  key: string;
  recordType: ReminderItem['recordType'];
  title: string;
  /** Who gives the warranty or accepts the return. */
  party?: string;
  date: string;
  isEstimated?: boolean;
  path: string;
  applianceIds: string[];
}

type DeadlineSource = Pick<Workspace, 'appliances' | 'purchases' | 'maintenance'>;

export function describeDaysLeft(days: number): string {
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  if (days > 1) return `${days} days left`;
  return days === -1 ? '1 day ago' : `${-days} days ago`;
}

export const isOwned = (appliance: Appliance): boolean =>
  appliance.status === 'active' || appliance.status === 'stored';

/** Every dated obligation of the household, earliest first, past ones included. */
export function getDeadlines({ appliances, purchases, maintenance }: DeadlineSource): Deadline[] {
  const owned = appliances.filter(isOwned);
  const ownedIds = new Set(owned.map((a) => a.id));
  const activePurchases = purchases.filter((p) => !p.archived);
  const deadlines: Deadline[] = [];

  owned.forEach(({ id, name, warranty }) => {
    if (!warranty) return;
    deadlines.push({
      key: `warranty-${id}`,
      recordType: 'warranty',
      title: name,
      party: warranty.provider,
      date: warranty.endDate,
      isEstimated: warranty.isEstimatedEnd,
      path: `/appliances/${id}`,
      applianceIds: [id],
    });
  });

  activePurchases.forEach((purchase) => {
    const { linkedApplianceIds: links } = purchase;
    // Everything bought here has been sold or given away.
    if (links.length > 0 && !links.some((id) => ownedIds.has(id))) return;
    const returnWindow = getPurchaseReturn(purchase, appliances);
    if (!returnWindow) return;
    deadlines.push({
      key: `return-${purchase.id}`,
      recordType: 'return_window',
      title: purchase.productName,
      party: purchase.seller,
      date: returnWindow.deadlineDate,
      path: `/purchases/${purchase.id}`,
      applianceIds: links,
    });
  });

  // Return deadlines typed on an appliance that has no purchase record.
  const activePurchaseIds = new Set(activePurchases.map((p) => p.id));
  owned.forEach(({ id, name, returnWindow }) => {
    if (!returnWindow || activePurchaseIds.has(returnWindow.purchaseId)) return;
    deadlines.push({
      key: `return-${id}`,
      recordType: 'return_window',
      title: name,
      date: returnWindow.deadlineDate,
      path: `/appliances/${id}`,
      applianceIds: [id],
    });
  });

  maintenance.forEach((task) => {
    if (!isOpenTask(task) || !ownedIds.has(task.applianceId)) return;
    deadlines.push({
      key: `maintenance-${task.id}`,
      recordType: 'maintenance',
      title: `${task.title} — ${task.applianceName}`,
      date: task.dueDate,
      path: '/care',
      applianceIds: [task.applianceId],
    });
  });

  return deadlines.sort((a, b) => a.date.localeCompare(b.date));
}
