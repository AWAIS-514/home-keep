import React from 'react';

import { PurchasesWebChromeContext } from './purchases-web-chrome-context';
import type { PurchasesWebChromeProviderProps } from './types';

export function PurchasesWebChromeProvider({
  value,
  children,
}: PurchasesWebChromeProviderProps): React.JSX.Element {
  return (
    <PurchasesWebChromeContext.Provider value={value}>{children}</PurchasesWebChromeContext.Provider>
  );
}
