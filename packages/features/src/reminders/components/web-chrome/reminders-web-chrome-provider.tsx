import React from 'react';

import { RemindersWebChromeContext } from './reminders-web-chrome-context';
import type { RemindersWebChromeProviderProps } from './types';

export function RemindersWebChromeProvider({
  value,
  children,
}: RemindersWebChromeProviderProps): React.JSX.Element {
  return (
    <RemindersWebChromeContext.Provider value={value}>{children}</RemindersWebChromeContext.Provider>
  );
}
