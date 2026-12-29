import React from 'react';

import { useSessionBootstrap } from '../core/services';
import { AppContent } from './app-content';
import { AppProviders } from './AppProviders';

export function App(): React.JSX.Element {
  useSessionBootstrap();

  return (
    <AppProviders>
      <AppContent />
    </AppProviders>
  );
}
