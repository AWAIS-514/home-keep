import React from 'react';

import { SearchWebChromeProvider } from '@homekeep/features';

import { PageHeader, StateMessage, TextField, WebLink } from '../../components';
import { useNavigation } from '../../core/navigation';
import { createWebLayoutStyles } from '../../styles/layout.styles';

export function SearchWebChrome({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <SearchWebChromeProvider
      value={{
        PageHeader,
        TextField,
        WebLink,
        StateMessage,
        createLayoutStyles: createWebLayoutStyles,
        useNavigation,
      }}
    >
      {children}
    </SearchWebChromeProvider>
  );
}
