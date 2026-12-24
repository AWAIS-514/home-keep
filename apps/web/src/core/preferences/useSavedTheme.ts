import { useEffect } from 'react';

import { useAppStateStore } from '@homekeep/shared';

const THEME_KEY = 'homekeep.v1.theme';

/** Remembers light or dark mode on this device, for visitors too. */
export function useSavedTheme(): void {
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(THEME_KEY);
      if (saved) useAppStateStore.getState().setDarkTheme(saved === 'dark');
    } catch {
      // Storage is blocked: keep the default theme.
    }
    return useAppStateStore.subscribe((state, previous) => {
      if (state.isDarkTheme === previous.isDarkTheme) return;
      try {
        window.localStorage.setItem(THEME_KEY, state.isDarkTheme ? 'dark' : 'light');
      } catch {
        // The choice still applies until the page is closed.
      }
    });
  }, []);
}
