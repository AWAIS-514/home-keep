import React from 'react';

import { HomeWebChromeProvider } from '@homekeep/features';

import { IconTile, PageHeader, SectionCard, StateMessage, WebLink } from '../../components';
import { useNavigation } from '../../core/navigation';
import { createWebLayoutStyles } from '../../styles/layout.styles';
import { ApplianceThumb } from '../appliances/ApplianceThumb';
import { WarrantyMeter } from '../appliances/WarrantyMeter';
import { DeadlineRows } from '../deadlines';
import { RepairTable } from '../repairs';
import { DecoderSearchForm } from './DecoderSearchForm';
import { createHomeViewStyles } from './home.styles';

export function HomeWebChrome({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <HomeWebChromeProvider
      value={{
        IconTile,
        PageHeader,
        SectionCard,
        StateMessage,
        WebLink,
        ApplianceThumb,
        WarrantyMeter,
        DeadlineRows,
        RepairTable,
        DecoderSearchForm,
        createLayoutStyles: createWebLayoutStyles,
        createHomeViewStyles,
        useNavigation,
      }}
    >
      {children}
    </HomeWebChromeProvider>
  );
}
