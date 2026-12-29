import { useContext } from 'react';

import { CareWebChromeContext } from './care-web-chrome-context';
import type { CareWebChrome } from './types';

export function useCareWebChrome(): CareWebChrome {
  const value = useContext(CareWebChromeContext);
  if (!value) throw new Error('CareWebChromeProvider is required');
  return value;
}
