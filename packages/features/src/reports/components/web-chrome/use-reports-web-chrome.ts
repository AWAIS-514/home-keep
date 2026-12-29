import { useContext } from 'react';

import { ReportsWebChromeContext } from './reports-web-chrome-context';
import type { ReportsWebChrome } from './types';

export function useReportsWebChrome(): ReportsWebChrome {
  const value = useContext(ReportsWebChromeContext);
  if (!value) throw new Error('ReportsWebChromeProvider is required');
  return value;
}
