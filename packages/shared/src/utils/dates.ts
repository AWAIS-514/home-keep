import type { CoverageState, ReturnWindowState } from '../api/schemas';
import { getRegionLocale, getTodayIso } from './region';

const MS_PER_DAY = 86_400_000;

export function getDaysRemaining(targetIsoDate: string, now: Date = new Date()): number {
  const target = new Date(targetIsoDate);
  if (Number.isNaN(target.getTime())) {
    return 0;
  }
  const startOfToday = Date.parse(`${getTodayIso(now)}T00:00:00Z`);
  const startOfTarget = Date.UTC(
    target.getUTCFullYear(),
    target.getUTCMonth(),
    target.getUTCDate(),
  );
  return Math.ceil((startOfTarget - startOfToday) / MS_PER_DAY);
}

export function formatShortDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  return new Intl.DateTimeFormat(getRegionLocale(), {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(parsed);
}

export function calculateEstimatedWarrantyEnd(
  startIsoDate: string,
  durationMonths: number,
): string {
  const start = new Date(startIsoDate);
  if (Number.isNaN(start.getTime()) || durationMonths <= 0) {
    return startIsoDate;
  }
  const end = new Date(
    Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + durationMonths, start.getUTCDate()),
  );
  return end.toISOString().slice(0, 10);
}

export function computeCoverageState(endIsoDate: string): CoverageState {
  const days = getDaysRemaining(endIsoDate);
  if (days < 0) return 'expired';
  if (days <= 30) return 'expiring_soon';
  return 'active';
}

export function computeReturnWindowState(deadlineIsoDate: string): ReturnWindowState {
  const days = getDaysRemaining(deadlineIsoDate);
  if (days < 0) return 'closed';
  if (days <= 7) return 'closing_soon';
  return 'open';
}

export function getElapsedPercent(
  startIsoDate: string,
  endIsoDate: string,
  now: Date = new Date(),
): number {
  const start = new Date(startIsoDate).getTime();
  const end = new Date(endIsoDate).getTime();
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return 100;
  const elapsed = ((now.getTime() - start) / (end - start)) * 100;
  return Math.round(Math.min(100, Math.max(0, elapsed)));
}
