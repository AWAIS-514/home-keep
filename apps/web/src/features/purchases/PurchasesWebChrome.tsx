import React from 'react';

import {
  CATEGORY_SUGGESTIONS,
  PurchasesWebChromeProvider,
  ROOM_SUGGESTIONS,
} from '@homekeep/features';

import {
  ChoicePills,
  DataTable,
  DateField,
  DetailList,
  Dialog,
  FileField,
  FormError,
  PageHeader,
  SectionCard,
  SelectField,
  StateMessage,
  TextField,
  WebLink,
} from '../../components';
import { showToast } from '../../core/feedback';
import { downloadCsv, toFileUpload } from '../../core/files';
import { useNavigation } from '../../core/navigation';
import { services, useServiceAction } from '../../core/services';
import { createWebLayoutStyles } from '../../styles/layout.styles';
import { getCurrencyOptions } from '../account';
import { AddDocumentCard, DocumentList } from '../documents';
import { NotFoundView } from '../not-found';
import { PrivateField, ReadOnlyView, SharingControls, useHouseholdAccess } from '../sharing';

export function PurchasesWebChrome({ children }: { children: React.ReactNode }): React.JSX.Element {
  return (
    <PurchasesWebChromeProvider
      value={{
        PageHeader,
        FormError,
        SelectField,
        TextField,
        DateField,
        FileField,
        WebLink,
        DetailList,
        Dialog,
        ChoicePills,
        DataTable,
        StateMessage,
        SectionCard,
        NotFoundView,
        PrivateField,
        ReadOnlyView,
        SharingControls,
        AddDocumentCard,
        DocumentList,
        createLayoutStyles: createWebLayoutStyles,
        showToast,
        downloadCsv,
        useNavigation,
        useServiceAction,
        services,
        useHouseholdAccess,
        getCurrencyOptions,
        toFileUpload,
        categorySuggestions: CATEGORY_SUGGESTIONS,
        roomSuggestions: ROOM_SUGGESTIONS,
      }}
    >
      {children}
    </PurchasesWebChromeProvider>
  );
}
