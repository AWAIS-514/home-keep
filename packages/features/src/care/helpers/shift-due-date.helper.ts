import { addDays } from '@homekeep/shared';

/** Pushes a YYYY-MM-DD due date forward; returns nothing when the date cannot be read. */
export function shiftDueDate(currentDue: string, days: number): string | undefined {
  const parsed = Date.parse(`${currentDue}T00:00:00Z`);
  if (Number.isNaN(parsed)) return undefined;
  return addDays(currentDue, days);
}
