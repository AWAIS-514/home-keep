import { createContext } from 'react';

import type { RepairsWebChrome } from './types';

export const RepairsWebChromeContext = createContext<RepairsWebChrome | null>(null);
