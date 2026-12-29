import React from 'react';

import { WarrantiesWebChromeContext } from './warranties-web-chrome-context';
import type { WarrantiesWebChromeProviderProps } from './types';

export function WarrantiesWebChromeProvider({
  value,
  children,
}: WarrantiesWebChromeProviderProps): React.JSX.Element {
  return (
    <WarrantiesWebChromeContext.Provider value={value}>{children}</WarrantiesWebChromeContext.Provider>
  );
}
