import React from 'react';

import { DocumentsWebChromeProvider } from '@homekeep/features';
import type { StoredFile } from '@homekeep/shared';

import {
  ChoicePills,
  ConfirmDialog,
  Dialog,
  FileField,
  FormError,
  PageHeader,
  SelectField,
  StateMessage,
  TextField,
  WebLink,
} from '../../components';
import { showToast } from '../../core/feedback';
import { downloadBlob, toFileUpload, useStoredFile } from '../../core/files';
import { services, useServiceAction } from '../../core/services';
import { createWebLayoutStyles } from '../../styles/layout.styles';
import { PrivateField, SharingControls, useHouseholdAccess } from '../sharing';

export function DocumentsWebChrome({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <DocumentsWebChromeProvider
      value={{
        PageHeader,
        FormError,
        SelectField,
        TextField,
        FileField,
        WebLink,
        Dialog,
        ConfirmDialog,
        ChoicePills,
        StateMessage,
        PrivateField,
        SharingControls,
        createLayoutStyles: createWebLayoutStyles,
        showToast,
        downloadStoredFile: (fileName: string, file: StoredFile) =>
          downloadBlob(fileName, new Blob([file.content], { type: file.mimeType })),
        toFileUpload,
        useStoredFile,
        useServiceAction,
        services,
        useHouseholdAccess,
      }}
    >
      {children}
    </DocumentsWebChromeProvider>
  );
}
