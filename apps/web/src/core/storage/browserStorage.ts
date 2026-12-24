import type { SessionStorageAdapter } from '@homekeep/shared';

const isBrowser = typeof window !== 'undefined';

// Does nothing during server rendering, where no visitor data may be kept.
export const browserStorage: SessionStorageAdapter = {
  getItem: (key) => (isBrowser ? window.localStorage.getItem(key) : null),
  setItem: (key, value) => {
    if (isBrowser) window.localStorage.setItem(key, value);
  },
  removeItem: (key) => {
    if (isBrowser) window.localStorage.removeItem(key);
  },
};
