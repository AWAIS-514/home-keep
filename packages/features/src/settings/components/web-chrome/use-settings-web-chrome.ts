import { useContext } from 'react';

import { SettingsWebChromeContext } from './settings-web-chrome-context';
import type { SettingsWebChrome } from './types';

export function useSettingsWebChrome(): SettingsWebChrome {
  const value = useContext(SettingsWebChromeContext);
  if (!value) throw new Error('SettingsWebChromeProvider is required');
  return value;
}
