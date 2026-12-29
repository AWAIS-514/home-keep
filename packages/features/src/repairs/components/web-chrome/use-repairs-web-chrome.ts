import { useContext } from 'react';

import { RepairsWebChromeContext } from './repairs-web-chrome-context';
import type { RepairsWebChrome } from './types';

export function useRepairsWebChrome(): RepairsWebChrome {
  const value = useContext(RepairsWebChromeContext);
  if (!value) throw new Error('RepairsWebChromeProvider is required');
  return value;
}
