import { getIntlSupportedValues } from './get-intl-supported-values.helper';
import type { RegionOption } from '../types/region.types';

export function getTimeZoneOptions(current: string): RegionOption[] {
  const zones = new Set(['UTC', ...getIntlSupportedValues('timeZone')]);
  if (current) zones.add(current);
  return [...zones].map((zone) => ({ value: zone, label: zone.replace(/_/g, ' ') }));
}
