import React from 'react';

import { ReportsWebChromeContext } from './reports-web-chrome-context';
import type { ReportsWebChromeProviderProps } from './types';

export function ReportsWebChromeProvider({
  value,
  children,
}: ReportsWebChromeProviderProps): React.JSX.Element {
  return (
    <ReportsWebChromeContext.Provider value={value}>{children}</ReportsWebChromeContext.Provider>
  );
}
