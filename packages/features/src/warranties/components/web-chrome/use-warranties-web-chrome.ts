import { useContext } from 'react';

import { WarrantiesWebChromeContext } from './warranties-web-chrome-context';
import type { WarrantiesWebChrome } from './types';

export function useWarrantiesWebChrome(): WarrantiesWebChrome {
  const value = useContext(WarrantiesWebChromeContext);
  if (!value) throw new Error('WarrantiesWebChromeProvider is required');
  return value;
}
