import React from 'react';

import { HouseholdWebChromeContext } from './household-web-chrome-context';
import type { HouseholdWebChromeProviderProps } from './types';

export function HouseholdWebChromeProvider({
  value,
  children,
}: HouseholdWebChromeProviderProps): React.JSX.Element {
  return (
    <HouseholdWebChromeContext.Provider value={value}>{children}</HouseholdWebChromeContext.Provider>
  );
}
