import { useContext } from 'react';

import { HouseholdWebChromeContext } from './household-web-chrome-context';
import type { HouseholdWebChrome } from './types';

export function useHouseholdWebChrome(): HouseholdWebChrome {
  const value = useContext(HouseholdWebChromeContext);
  if (!value) throw new Error('HouseholdWebChromeProvider is required');
  return value;
}
