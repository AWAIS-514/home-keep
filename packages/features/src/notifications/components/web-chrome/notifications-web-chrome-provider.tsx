import React from 'react';

import { NotificationsWebChromeContext } from './notifications-web-chrome-context';
import type { NotificationsWebChromeProviderProps } from './types';

export function NotificationsWebChromeProvider({
  value,
  children,
}: NotificationsWebChromeProviderProps): React.JSX.Element {
  return (
    <NotificationsWebChromeContext.Provider value={value}>{children}</NotificationsWebChromeContext.Provider>
  );
}
