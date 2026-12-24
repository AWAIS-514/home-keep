export interface RegionSettings {
  locale: string;
  timeZone: string;
}

const DEFAULT_REGION: RegionSettings = { locale: 'en-US', timeZone: 'UTC' };
let region = DEFAULT_REGION;

/** Applied when a session opens, so dates and money follow the signed-in person's settings. */
export function setRegionSettings(next: RegionSettings | null): void {
  region = next ?? DEFAULT_REGION;
}

export function getRegionLocale(): string {
  return region.locale;
}

/** Today's calendar date where the person lives, which can differ from the UTC date. */
export function getTodayIso(now: Date = new Date()): string {
  if (region.timeZone === 'UTC') return now.toISOString().slice(0, 10);
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: region.timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(now);
    const part = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
    return `${part('year')}-${part('month')}-${part('day')}`;
  } catch {
    return now.toISOString().slice(0, 10);
  }
}
