import { createContext } from 'react';

import type { HomeWebChrome } from './types';

export const HomeWebChromeContext = createContext<HomeWebChrome | null>(null);
