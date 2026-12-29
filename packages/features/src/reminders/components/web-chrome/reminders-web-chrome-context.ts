import { createContext } from 'react';

import type { RemindersWebChrome } from './types';

export const RemindersWebChromeContext = createContext<RemindersWebChrome | null>(null);
