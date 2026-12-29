import React from 'react';

import { SettingsWebChromeProvider } from '@homekeep/features';

import {
  CheckboxField,
  ChoicePills,
  DataTable,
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
import { downloadJson } from '../../core/files';
import { useNavigation } from '../../core/navigation';
import { services, useServiceAction } from '../../core/services';
import { createWebLayoutStyles } from '../../styles/layout.styles';
import { NotFoundView } from '../not-found';

export function SettingsWebChrome({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <SettingsWebChromeProvider
      value={{
        PageHeader,
        FormError,
        SelectField,
        TextField,
        TextAreaField,
        DateField,
        CheckboxField,
        Dialog,
        ChoicePills,
        DataTable,
        StateMessage,
        NotFoundView,
        createLayoutStyles: createWebLayoutStyles,
        showToast,
        downloadJson,
        useNavigation,
        useServiceAction,
        services,
      }}
    >
      {children}
    </SettingsWebChromeProvider>
  );
}
