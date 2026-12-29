import React from 'react';

import { DeadlinesWebChromeProvider } from '@homekeep/features';

import { WebLink } from '../../components';
import { createWebLayoutStyles } from '../../styles/layout.styles';

export function DeadlinesWebChrome({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <DeadlinesWebChromeProvider
      value={{
        WebLink,
        createLayoutStyles: createWebLayoutStyles,
      }}
    >
      {children}
    </DeadlinesWebChromeProvider>
  );
}
