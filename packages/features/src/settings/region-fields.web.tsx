import React, { useMemo } from 'react';

import type { Language } from '@homekeep/shared';

import { getCountryOptions } from './helpers/get-country-options.helper';
import { getCurrencyOptions } from './helpers/get-currency-options.helper';
import { getTimeZoneOptions } from './helpers/get-time-zone-options.helper';
import { LANGUAGE_OPTIONS } from './language-options';
import type { RegionValues } from './types/region.types';
import { useSettingsWebChrome } from './components/web-chrome';

export function RegionFields({
  values,
  onChange,
}: {
  values: RegionValues;
  onChange: (patch: Partial<RegionValues>) => void;
}): React.JSX.Element {
  const { SelectField } = useSettingsWebChrome();
  const countries = useMemo(getCountryOptions, []);
  const currencies = useMemo(getCurrencyOptions, []);
  const timeZones = useMemo(() => getTimeZoneOptions(values.timeZone), [values.timeZone]);

  return (
    <div className="hk-form">
      <SelectField
        label="Country"
        required
        placeholder="Choose a country"
        options={countries}
        value={values.country}
        onChange={(country: string) => onChange({ country })}
      />
      <SelectField
        label="Time zone"
        required
        hint="Decides when a deadline day starts"
        options={timeZones}
        value={values.timeZone}
        onChange={(timeZone: string) => onChange({ timeZone })}
      />
      <SelectField
        label="Preferred currency"
        required
        hint="Filled in for new records"
        options={currencies}
        value={values.preferredCurrency}
        onChange={(preferredCurrency: string) => onChange({ preferredCurrency })}
      />
      <SelectField
        label="Language and date style"
        options={LANGUAGE_OPTIONS}
        value={values.language}
        onChange={(language: string) => onChange({ language: language as Language })}
      />
    </div>
  );
}
