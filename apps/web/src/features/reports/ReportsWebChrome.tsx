import React from 'react';

import { ReportsWebChromeProvider } from '@homekeep/features';

import {
  ChoicePills,
  DataTable,
  DateField,
  FormError,
  PageHeader,
  SectionCard,
  SelectField,
  StateMessage,
} from '../../components';
import { showToast } from '../../core/feedback';
import { downloadCsv, downloadPdf } from '../../core/files';
import { services } from '../../core/services';
import { createWebLayoutStyles } from '../../styles/layout.styles';

export function ReportsWebChrome({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <ReportsWebChromeProvider
      value={{
        PageHeader,
        FormError,
        SelectField,
        DateField,
        ChoicePills,
        DataTable,
        SectionCard,
        StateMessage,
        createLayoutStyles: createWebLayoutStyles,
        showToast,
        downloadCsv,
        downloadPdf,
        services,
      }}
    >
      {children}
    </ReportsWebChromeProvider>
  );
}
