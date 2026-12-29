import { useContext } from 'react';

import { RemindersWebChromeContext } from './reminders-web-chrome-context';
import type { RemindersWebChrome } from './types';

export function useRemindersWebChrome(): RemindersWebChrome {
  const value = useContext(RemindersWebChromeContext);
  if (!value) throw new Error('RemindersWebChromeProvider is required');
  return value;
}
