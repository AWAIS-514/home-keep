import { useContext } from 'react';

import { PurchasesWebChromeContext } from './purchases-web-chrome-context';
import type { PurchasesWebChrome } from './types';

export function usePurchasesWebChrome(): PurchasesWebChrome {
  const value = useContext(PurchasesWebChromeContext);
  if (!value) throw new Error('PurchasesWebChromeProvider is required');
  return value;
}
