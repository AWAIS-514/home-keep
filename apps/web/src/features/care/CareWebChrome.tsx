import React from 'react';

import { CareWebChromeProvider } from '@homekeep/features';

import {
  ChoicePills,
  DateField,
  Dialog,
  FormError,
  PageHeader,
  SelectField,
  StateMessage,
  TextAreaField,
  TextField,
} from '../../components';
import { showToast } from '../../core/feedback';
import { useNavigation } from '../../core/navigation';
import { services, useServiceAction } from '../../core/services';
import { createWebLayoutStyles } from '../../styles/layout.styles';
import { useHouseholdAccess } from '../sharing';

export function CareWebChrome({ children }: { children: React.ReactNode }): React.JSX.Element {
  return (
    <CareWebChromeProvider
      value={{
        PageHeader,
        FormError,
        SelectField,
        TextField,
        TextAreaField,
        DateField,
        Dialog,
        ChoicePills,
        StateMessage,
        createLayoutStyles: createWebLayoutStyles,
        showToast,
        useNavigation,
        useServiceAction,
        services,
        useHouseholdAccess,
      }}
    >
      {children}
    </CareWebChromeProvider>
  );
}
