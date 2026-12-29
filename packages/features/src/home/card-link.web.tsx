import React from 'react';

import { AppText } from '@homekeep/ui';

import { useHomeWebChrome } from './components/web-chrome';

export function CardLink({ to, label }: { to: string; label: string }): React.JSX.Element {
  const { WebLink } = useHomeWebChrome();
  return (
    <WebLink to={to}>
      <AppText variant="bodyStrong" tone="copper">
        {label}
      </AppText>
    </WebLink>
  );
}
