import React from 'react';

import { AppCard, AppText } from '@homekeep/ui';

export function PageLoading(): React.JSX.Element {
  return (
    <AppCard accessibilityLiveRegion="polite">
      <AppText variant="body" tone="muted">
        Loading your records…
      </AppText>
    </AppCard>
  );
}
