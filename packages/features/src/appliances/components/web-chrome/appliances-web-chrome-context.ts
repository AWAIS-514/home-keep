import { createContext } from 'react';

import type { AppliancesWebChrome } from './types';

export const AppliancesWebChromeContext = createContext<AppliancesWebChrome | null>(null);
