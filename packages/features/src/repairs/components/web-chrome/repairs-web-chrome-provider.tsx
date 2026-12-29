import React from 'react';

import { RepairsWebChromeContext } from './repairs-web-chrome-context';
import type { RepairsWebChromeProviderProps } from './types';

export function RepairsWebChromeProvider({
  value,
  children,
}: RepairsWebChromeProviderProps): React.JSX.Element {
  return (
    <RepairsWebChromeContext.Provider value={value}>{children}</RepairsWebChromeContext.Provider>
  );
}
