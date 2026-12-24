import type { Appliance, Workspace } from '../api/schemas';
import { getMaintenanceCost, isOpenTask } from './maintenance';
import { getRepairTitle } from './repairs';

export type TimelineKind =
  'purchase' | 'installation' | 'warranty' | 'issue' | 'repair' | 'maintenance';

export interface TimelineEvent {
  id: string;
  kind: TimelineKind;
  date: string;
  title: string;
  detail?: string;
  cost?: { amount: number; currency: string };
  path?: string;
}

type TimelineSource = Pick<Workspace, 'purchases' | 'issues' | 'repairs' | 'maintenance'>;

const toCost = (amount: number, currency: string) =>
  amount > 0 ? { amount, currency } : undefined;

/** Everything that has happened to one appliance, newest first. Planned work is left out. */
export function getApplianceTimeline(
  appliance: Appliance,
  { purchases, issues, repairs, maintenance }: TimelineSource,
): TimelineEvent[] {
  const events: TimelineEvent[] = [];
  const isLinked = (record: { applianceId?: string }) => record.applianceId === appliance.id;

  const bought = purchases.filter(
    (p) => !p.archived && p.linkedApplianceIds.includes(appliance.id),
  );
  bought.forEach((p) =>
    events.push({
      id: p.id,
      kind: 'purchase',
      date: p.purchaseDate,
      title: `Bought from ${p.seller}`,
      path: `/purchases/${p.id}`,
    }),
  );
  if (bought.length === 0 && appliance.purchaseDate) {
    events.push({
      id: `${appliance.id}-bought`,
      kind: 'purchase',
      date: appliance.purchaseDate,
      title: 'Bought',
    });
  }
  if (appliance.installationDate) {
    events.push({
      id: `${appliance.id}-installed`,
      kind: 'installation',
      date: appliance.installationDate,
      title: 'Installed',
    });
  }
  if (appliance.warranty) {
    events.push({
      id: appliance.warranty.id,
      kind: 'warranty',
      date: appliance.warranty.startDate,
      title: 'Warranty started',
      detail: appliance.warranty.provider,
    });
  }

  issues.filter(isLinked).forEach((issue) => {
    events.push({
      id: issue.id,
      kind: 'issue',
      date: issue.reportedDate,
      title: `Problem reported: ${issue.symptoms}`,
      detail: issue.errorCode && `Error code ${issue.errorCode}`,
    });
    if (issue.status === 'resolved' && issue.resolvedDate) {
      events.push({
        id: `${issue.id}-resolved`,
        kind: 'issue',
        date: issue.resolvedDate,
        title: `Problem solved: ${issue.symptoms}`,
        detail: issue.outcome,
      });
    }
  });

  repairs.filter(isLinked).forEach((repair) =>
    events.push({
      id: repair.id,
      kind: 'repair',
      date: repair.visitDate,
      title: getRepairTitle(repair),
      detail: repair.technicianName || undefined,
      cost: toCost(repair.totalCost, repair.currency),
      path: `/repairs/${repair.id}`,
    }),
  );

  maintenance
    .filter((task) => isLinked(task) && !isOpenTask(task))
    .forEach((task) =>
      events.push({
        id: task.id,
        kind: 'maintenance',
        date: task.finishedDate ?? task.dueDate,
        title: task.status === 'skipped' ? `Skipped: ${task.title}` : task.title,
        detail: task.notes,
        cost: toCost(getMaintenanceCost(task), task.currency),
      }),
    );

  // Reversed first, because sorting keeps the order of events that share a day.
  return events.reverse().sort((a, b) => b.date.localeCompare(a.date));
}
