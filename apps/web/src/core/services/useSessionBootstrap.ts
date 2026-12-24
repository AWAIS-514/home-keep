import { useEffect } from 'react';

import { services } from './services';

export function useSessionBootstrap(): void {
  useEffect(() => {
    void services.auth.restoreSession();

    // Keeps other open tabs in step, so an old tab cannot overwrite newer records.
    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key.startsWith('homekeep.v1.')) {
        void services.auth.restoreSession();
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);
}
