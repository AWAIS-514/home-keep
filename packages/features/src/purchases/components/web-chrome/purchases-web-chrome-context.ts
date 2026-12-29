import { createContext } from 'react';

import type { PurchasesWebChrome } from './types';

export const PurchasesWebChromeContext = createContext<PurchasesWebChrome | null>(null);
