import { useContext } from 'react';

import { DeadlinesWebChromeContext } from './deadlines-web-chrome-context';
import type { DeadlinesWebChrome } from './types';

export function useDeadlinesWebChrome(): DeadlinesWebChrome {
  const value = useContext(DeadlinesWebChromeContext);
  if (!value) throw new Error('DeadlinesWebChromeProvider is required');
  return value;
}
