import React from 'react';

import { WarrantiesWebChromeProvider } from '@homekeep/features';

import { ChoicePills, PageHeader, StateMessage, WebLink } from '../../components';
import { useNavigation } from '../../core/navigation';
import { createWebLayoutStyles } from '../../styles/layout.styles';
import { DeadlineList } from '../deadlines';

export function WarrantiesWebChrome({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <WarrantiesWebChromeProvider
      value={{
        PageHeader,
        ChoicePills,
        StateMessage,
        WebLink,
        DeadlineList,
        createLayoutStyles: createWebLayoutStyles,
        useNavigation,
      }}
    >
      {children}
    </WarrantiesWebChromeProvider>
  );
}
