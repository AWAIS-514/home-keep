import React from 'react';

import { AppText } from '@homekeep/ui';

export function ApplianceEmptyNote({ children }: { children: string }): React.JSX.Element {
  return (
    <AppText variant="body" tone="muted">
      {children}
    </AppText>
  );
}
