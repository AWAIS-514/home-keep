import React from 'react';

import { SettingsWebChromeContext } from './settings-web-chrome-context';
import type { SettingsWebChromeProviderProps } from './types';

export function SettingsWebChromeProvider({
  value,
  children,
}: SettingsWebChromeProviderProps): React.JSX.Element {
  return (
    <SettingsWebChromeContext.Provider value={value}>{children}</SettingsWebChromeContext.Provider>
  );
}
