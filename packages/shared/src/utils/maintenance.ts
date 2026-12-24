import type { Appliance, MaintenanceTask } from '../api/schemas';
import { getTodayIso } from './region';

const MS_PER_DAY = 86_400_000;

export const isOpenTask = (task: MaintenanceTask): boolean =>
  task.status === 'upcoming' || task.status === 'rescheduled';

export function addDays(isoDate: string, days: number): string {
  return new Date(Date.parse(`${isoDate}T00:00:00Z`) + days * MS_PER_DAY)
    .toISOString()
    .slice(0, 10);
}

/**
 * Suggested date of the next round. A finished task counts from the day it was done; a skipped one
 * keeps its rhythm but never lands in the past. The person can change the date.
 */
export function getNextDueDate(
  task: Pick<MaintenanceTask, 'dueDate' | 'repeatIntervalDays'>,
  finished: { status: 'completed'; date: string } | { status: 'skipped' },
  today: string = getTodayIso(),
): string | undefined {
  const interval = task.repeatIntervalDays;
  if (!interval) return undefined;
  if (finished.status === 'completed') return addDays(finished.date, interval);
  let next = addDays(task.dueDate, interval);
  while (next < today) next = addDays(next, interval);
  return next;
}

/** What a finished task cost. Records saved before real costs existed only have the estimate. */
export const getMaintenanceCost = (task: MaintenanceTask): number =>
  task.status === 'completed' ? (task.actualCost ?? task.estimatedCost) : 0;

export interface MaintenanceTemplate {
  title: string;
  repeatIntervalDays: number;
}

// Only care a person can do without tools or opening the appliance; anything else is a booking.
const TEMPLATES: readonly (MaintenanceTemplate & { words: readonly string[] })[] = [
  {
    title: 'Clean the detergent drawer and door seal',
    repeatIntervalDays: 30,
    words: ['washing machine', 'washer'],
  },
  {
    title: 'Run an empty cleaning cycle',
    repeatIntervalDays: 60,
    words: ['washing machine', 'washer', 'dishwasher'],
  },
  {
    title: 'Clean the removable filter',
    repeatIntervalDays: 30,
    words: ['dishwasher', 'air conditioner', 'vacuum'],
  },
  { title: 'Clean the lint filter', repeatIntervalDays: 7, words: ['dryer'] },
  {
    title: 'Check that the outside vent is not blocked',
    repeatIntervalDays: 90,
    words: ['dryer'],
  },
  { title: 'Replace the water filter', repeatIntervalDays: 180, words: ['refrigerator', 'fridge'] },
  {
    title: 'Clean the door seals',
    repeatIntervalDays: 90,
    words: ['refrigerator', 'fridge', 'freezer', 'oven', 'microwave'],
  },
  {
    title: 'Book a service by a qualified technician',
    repeatIntervalDays: 365,
    words: ['air conditioner', 'water heater'],
  },
];

const GENERAL_TEMPLATE: MaintenanceTemplate = {
  title: 'Look for visible damage on the cord and plug',
  repeatIntervalDays: 180,
};

/**
 * General guidance only; the manufacturer's instructions come first. Categories are typed freely,
 * so the name counts too: a "Bosch Dishwasher" may be filed under "Kitchen".
 */
export function getMaintenanceTemplates({
  category,
  name,
}: Pick<Appliance, 'category' | 'name'>): MaintenanceTemplate[] {
  const text = `${category} ${name}`;
  // Whole words only, so a dishwasher is not taken for a washer.
  const isAbout = (word: string) => new RegExp(`\\b${word}\\b`, 'i').test(text);
  return [
    ...TEMPLATES.filter((t) => t.words.some(isAbout)).map(({ title, repeatIntervalDays }) => ({
      title,
      repeatIntervalDays,
    })),
    GENERAL_TEMPLATE,
  ];
}
