import { createContext } from 'react';

import type { DeadlinesWebChrome } from './types';

export const DeadlinesWebChromeContext = createContext<DeadlinesWebChrome | null>(null);
