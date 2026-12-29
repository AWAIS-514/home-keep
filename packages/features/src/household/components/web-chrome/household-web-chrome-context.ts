import { createContext } from 'react';

import type { HouseholdWebChrome } from './types';

export const HouseholdWebChromeContext = createContext<HouseholdWebChrome | null>(null);
