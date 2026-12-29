type IntlWithSupportedValues = typeof Intl & {
  supportedValuesOf?: (key: 'currency' | 'timeZone') => string[];
};

export function getIntlSupportedValues(key: 'currency' | 'timeZone'): string[] {
  return (Intl as IntlWithSupportedValues).supportedValuesOf?.(key) ?? [];
}
