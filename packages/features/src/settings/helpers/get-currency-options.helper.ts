import { getIntlSupportedValues } from './get-intl-supported-values.helper';
import type { RegionOption } from '../types/region.types';

export function getCurrencyOptions(): RegionOption[] {
  const names = new Intl.DisplayNames(['en'], { type: 'currency' });
  return getIntlSupportedValues('currency').map((code) => ({
    value: code,
    label: `${code} — ${names.of(code) ?? code}`,
  }));
}
