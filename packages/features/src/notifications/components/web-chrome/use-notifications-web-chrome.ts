import { useContext } from 'react';

import { NotificationsWebChromeContext } from './notifications-web-chrome-context';
import type { NotificationsWebChrome } from './types';

export function useNotificationsWebChrome(): NotificationsWebChrome {
  const value = useContext(NotificationsWebChromeContext);
  if (!value) throw new Error('NotificationsWebChromeProvider is required');
  return value;
}
