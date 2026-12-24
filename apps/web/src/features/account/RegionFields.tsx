import React, { useMemo } from 'react';

import type { Language, User } from '@homekeep/shared';

import { SelectField } from '../../components';
import {
  getCountryOptions,
  getCurrencyOptions,
  getTimeZoneOptions,
  LANGUAGE_OPTIONS,
} from './regionOptions';

export type RegionValues = Pick<User, 'country' | 'timeZone' | 'preferredCurrency' | 'language'>;

export function RegionFields({
  values,
  onChange,
}: {
  values: RegionValues;
  onChange: (patch: Partial<RegionValues>) => void;
}): React.JSX.Element {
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
        onChange={(country) => onChange({ country })}
      />
      <SelectField
        label="Time zone"
        required
        hint="Decides when a deadline day starts"
        options={timeZones}
        value={values.timeZone}
        onChange={(timeZone) => onChange({ timeZone })}
      />
      <SelectField
        label="Preferred currency"
        required
        hint="Filled in for new records"
        options={currencies}
        value={values.preferredCurrency}
        onChange={(preferredCurrency) => onChange({ preferredCurrency })}
      />
      <SelectField
        label="Language and date style"
        options={LANGUAGE_OPTIONS}
        value={values.language}
        onChange={(language) => onChange({ language: language as Language })}
      />
    </div>
  );
}
