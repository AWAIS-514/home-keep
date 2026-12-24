import type { NotificationItem, ReminderItem, User } from '../api/schemas';
import { formatShortDate, getDaysRemaining } from './dates';
import type { Deadline } from './deadlines';

const AUTO_PREFIX = 'auto-';

type ReminderPreferences = Pick<
  User,
  'notifInApp' | 'notifReturn' | 'notifWarranty' | 'notifMaintenance'
>;

const DEADLINE_LABELS: Readonly<Record<ReminderItem['recordType'], string>> = {
  return_window: 'Last day to return',
  warranty: 'Warranty ends',
  maintenance: 'Maintenance due',
};

export const isAutomaticReminder = (reminder: ReminderItem): boolean =>
  reminder.id.startsWith(AUTO_PREFIX);

const findDeadline = (reminder: ReminderItem, deadlines: readonly Deadline[]) =>
  deadlines.find((deadline) =>
    isAutomaticReminder(reminder)
      ? reminder.id === AUTO_PREFIX + deadline.key
      : deadline.recordType === reminder.recordType &&
        deadline.applianceIds.includes(reminder.applianceId ?? ''),
  );

/**
 * Keeps reminders in step with the records: one is added for each coming deadline, a changed date
 * moves its reminders, and reminders of removed records disappear.
 */
export function reconcileReminders(
  reminders: readonly ReminderItem[],
  deadlines: readonly Deadline[],
  defaultLeadDays: number,
): ReminderItem[] {
  const kept = reminders.flatMap((reminder): ReminderItem[] => {
    // Not tied to a record, so there is nothing to follow.
    if (!isAutomaticReminder(reminder) && !reminder.applianceId) return [reminder];
    const deadline = findDeadline(reminder, deadlines);
    if (!deadline) return [];
    if (deadline.date === reminder.targetDate && deadline.title === reminder.title) {
      return [reminder];
    }
    return [
      {
        ...reminder,
        title: deadline.title,
        targetDate: deadline.date,
        sent: reminder.sent && deadline.date === reminder.targetDate,
      },
    ];
  });

  const knownIds = new Set(kept.map((r) => r.id));
  const added = deadlines
    .filter((d) => !knownIds.has(AUTO_PREFIX + d.key))
    .filter((d) => d.recordType === 'maintenance' || getDaysRemaining(d.date) >= 0)
    .map((d) => ({
      id: AUTO_PREFIX + d.key,
      recordType: d.recordType,
      applianceId: d.applianceIds[0],
      title: d.title,
      targetDate: d.date,
      leadDays: defaultLeadDays,
      channel: 'in_app' as const,
      sent: false,
    }));

  return [...kept, ...added];
}

function isWanted({ recordType }: ReminderItem, preferences: ReminderPreferences): boolean {
  if (!preferences.notifInApp) return false;
  if (recordType === 'warranty') return preferences.notifWarranty;
  if (recordType === 'maintenance') return preferences.notifMaintenance;
  return preferences.notifReturn;
}

/** In-app reminders whose day has come. Email ones wait for a backend that can send them. */
export function getDueReminders(
  reminders: readonly ReminderItem[],
  preferences: ReminderPreferences,
): ReminderItem[] {
  return reminders.filter((reminder) => {
    if (reminder.sent || reminder.isOff || reminder.channel !== 'in_app') return false;
    const daysLeft = getDaysRemaining(reminder.targetDate);
    // A missed task still needs doing; a missed return or warranty date can no longer be met.
    if (daysLeft < 0 && reminder.recordType !== 'maintenance') return false;
    return daysLeft <= reminder.leadDays && isWanted(reminder, preferences);
  });
}

export function toNotification(
  reminder: ReminderItem,
  deadlines: readonly Deadline[],
  now: Date = new Date(),
): NotificationItem {
  return {
    // The same reminder for the same date can never be delivered twice.
    id: `ntf-${reminder.id}-${reminder.targetDate}`,
    title: reminder.title,
    body: `${DEADLINE_LABELS[reminder.recordType]}: ${formatShortDate(reminder.targetDate)}`,
    targetPath: findDeadline(reminder, deadlines)?.path ?? '/warranties',
    createdAt: now.toISOString(),
    read: false,
  };
}
