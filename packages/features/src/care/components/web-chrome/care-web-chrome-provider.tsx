import React from 'react';

import { CareWebChromeContext } from './care-web-chrome-context';
import type { CareWebChromeProviderProps } from './types';

export function CareWebChromeProvider({
  value,
  children,
}: CareWebChromeProviderProps): React.JSX.Element {
  return (
    <CareWebChromeContext.Provider value={value}>{children}</CareWebChromeContext.Provider>
  );
}
