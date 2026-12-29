import { useContext } from 'react';

import { SearchWebChromeContext } from './search-web-chrome-context';
import type { SearchWebChrome } from './types';

export function useSearchWebChrome(): SearchWebChrome {
  const value = useContext(SearchWebChromeContext);
  if (!value) throw new Error('SearchWebChromeProvider is required');
  return value;
}
