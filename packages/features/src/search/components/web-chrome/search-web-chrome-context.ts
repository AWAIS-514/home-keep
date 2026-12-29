import { createContext } from 'react';

import type { SearchWebChrome } from './types';

export const SearchWebChromeContext = createContext<SearchWebChrome | null>(null);
