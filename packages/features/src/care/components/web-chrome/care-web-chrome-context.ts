import { createContext } from 'react';

import type { CareWebChrome } from './types';

export const CareWebChromeContext = createContext<CareWebChrome | null>(null);
