export function describeLeadDays(days: number): string {
  return days === 1 ? '1 day before' : `${days} days before`;
}
