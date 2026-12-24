import { useEffect } from 'react';

import { services } from './services';

const HOUR_MS = 3_600_000;

/** Looks for due reminders while the app is open: every hour, and when the tab is shown again. */
export function useReminderRefresh(): void {
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === 'visible') void services.reminders.refresh();
    };
    const timer = window.setInterval(refresh, HOUR_MS);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);
}
