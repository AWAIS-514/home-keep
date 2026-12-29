import { useContext } from 'react';

import { HomeWebChromeContext } from './home-web-chrome-context';
import type { HomeWebChrome } from './types';

export function useHomeWebChrome(): HomeWebChrome {
  const value = useContext(HomeWebChromeContext);
  if (!value) throw new Error('HomeWebChromeProvider is required');
  return value;
}
