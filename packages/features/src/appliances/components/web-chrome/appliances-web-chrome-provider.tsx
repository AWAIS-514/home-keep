import React from 'react';

import { AppliancesWebChromeContext } from './appliances-web-chrome-context';
import type { AppliancesWebChromeProviderProps } from './types';

export function AppliancesWebChromeProvider({
  value,
  children,
}: AppliancesWebChromeProviderProps): React.JSX.Element {
  return (
    <AppliancesWebChromeContext.Provider value={value}>{children}</AppliancesWebChromeContext.Provider>
  );
}
