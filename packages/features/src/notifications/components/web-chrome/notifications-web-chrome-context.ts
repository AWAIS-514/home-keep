import { createContext } from 'react';

import type { NotificationsWebChrome } from './types';

export const NotificationsWebChromeContext = createContext<NotificationsWebChrome | null>(null);
