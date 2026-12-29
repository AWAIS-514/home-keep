import { useEffect } from 'react';

import { services } from './services';

export function useSessionBootstrap(): void {
  useEffect(() => {
    void services.auth.restoreSession();
  }, []);
}
