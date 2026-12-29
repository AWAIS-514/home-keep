import { createContext } from 'react';

import type { WarrantiesWebChrome } from './types';

export const WarrantiesWebChromeContext = createContext<WarrantiesWebChrome | null>(null);
