import React from 'react';

import { SearchWebChromeContext } from './search-web-chrome-context';
import type { SearchWebChromeProviderProps } from './types';

export function SearchWebChromeProvider({
  value,
  children,
}: SearchWebChromeProviderProps): React.JSX.Element {
  return (
    <SearchWebChromeContext.Provider value={value}>{children}</SearchWebChromeContext.Provider>
  );
}
