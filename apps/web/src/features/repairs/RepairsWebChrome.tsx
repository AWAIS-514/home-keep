import React from 'react';

import { RepairsWebChromeProvider } from '@homekeep/features';

import {
  ChoicePills,
  ConfirmDialog,
  DataTable,
  DateField,
  DetailList,
  Dialog,
  FileField,
  FormError,
  PageHeader,
  SelectField,
  StateMessage,
  TextAreaField,
  TextField,
  WebLink,
} from '../../components';
import { showToast } from '../../core/feedback';
import { toFileUpload } from '../../core/files';
import { useNavigation } from '../../core/navigation';
import { services, useServiceAction } from '../../core/services';
import { createWebLayoutStyles } from '../../styles/layout.styles';
import { getCurrencyOptions } from '../account';
import { AddDocumentCard, DocumentList } from '../documents';
import { NotFoundView } from '../not-found';
import { ReadOnlyView, useHouseholdAccess } from '../sharing';

export function RepairsWebChrome({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <RepairsWebChromeProvider
      value={{
        PageHeader,
        FormError,
        SelectField,
        TextField,
        TextAreaField,
        DateField,
        FileField,
        WebLink,
        DetailList,
        Dialog,
        ConfirmDialog,
        ChoicePills,
        DataTable,
        StateMessage,
        NotFoundView,
        ReadOnlyView,
        AddDocumentCard,
        DocumentList,
        createLayoutStyles: createWebLayoutStyles,
        showToast,
        toFileUpload,
        useNavigation,
        useServiceAction,
        services,
        useHouseholdAccess,
        getCurrencyOptions,
      }}
    >
      {children}
    </RepairsWebChromeProvider>
  );
}
