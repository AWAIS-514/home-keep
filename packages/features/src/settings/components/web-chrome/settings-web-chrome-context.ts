import { createContext } from 'react';

import type { SettingsWebChrome } from './types';

export const SettingsWebChromeContext = createContext<SettingsWebChrome | null>(null);
