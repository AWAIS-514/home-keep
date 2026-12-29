import { createContext } from 'react';

import type { ReportsWebChrome } from './types';

export const ReportsWebChromeContext = createContext<ReportsWebChrome | null>(null);
