import React from 'react';

import { HomeWebChromeContext } from './home-web-chrome-context';
import type { HomeWebChromeProviderProps } from './types';

export function HomeWebChromeProvider({
  value,
  children,
}: HomeWebChromeProviderProps): React.JSX.Element {
  return (
    <HomeWebChromeContext.Provider value={value}>{children}</HomeWebChromeContext.Provider>
  );
}
