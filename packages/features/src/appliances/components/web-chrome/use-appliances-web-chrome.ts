import { useContext } from 'react';

import { AppliancesWebChromeContext } from './appliances-web-chrome-context';
import type { AppliancesWebChrome } from './types';

export function useAppliancesWebChrome(): AppliancesWebChrome {
  const value = useContext(AppliancesWebChromeContext);
  if (!value) throw new Error('AppliancesWebChromeProvider is required');
  return value;
}
