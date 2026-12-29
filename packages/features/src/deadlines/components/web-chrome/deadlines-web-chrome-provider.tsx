import React from 'react';

import { DeadlinesWebChromeContext } from './deadlines-web-chrome-context';
import type { DeadlinesWebChromeProviderProps } from './types';

export function DeadlinesWebChromeProvider({
  value,
  children,
}: DeadlinesWebChromeProviderProps): React.JSX.Element {
  return (
    <DeadlinesWebChromeContext.Provider value={value}>{children}</DeadlinesWebChromeContext.Provider>
  );
}
