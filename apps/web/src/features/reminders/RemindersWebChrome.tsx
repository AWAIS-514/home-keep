import React from 'react';

import { RemindersWebChromeProvider } from '@homekeep/features';

import { FormError, SelectField } from '../../components';
import { showToast } from '../../core/feedback';
import { services, useServiceAction } from '../../core/services';
import { createWebLayoutStyles } from '../../styles/layout.styles';

export function RemindersWebChrome({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <RemindersWebChromeProvider
      value={{
        FormError,
        SelectField,
        createLayoutStyles: createWebLayoutStyles,
        showToast,
        useServiceAction,
        services,
      }}
    >
      {children}
    </RemindersWebChromeProvider>
  );
}
