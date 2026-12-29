import React from 'react';

import { AppliancesWebChromeProvider } from '@homekeep/features';

import {
  CheckboxField,
  ChoicePills,
  ConfirmDialog,
  DataTable,
  DateField,
  DetailList,
  Dialog,
  FileField,
  FormError,
  IconTile,
  PageHeader,
  SelectField,
  StateMessage,
  TextAreaField,
  TextField,
  WebLink,
} from '../../components';
import { showToast } from '../../core/feedback';
import { toFileUpload, useStoredFile } from '../../core/files';
import { useNavigation } from '../../core/navigation';
import { services, useServiceAction } from '../../core/services';
import { createWebLayoutStyles } from '../../styles/layout.styles';
import { getCurrencyOptions } from '../account';
import { AddTaskCard, TaskList } from '../care';
import { AddDocumentCard, DocumentList } from '../documents';
import { NotFoundView } from '../not-found';
import { ReminderCard } from '../reminders';
import { IssueDialog, IssueList, RepairList } from '../repairs';
import { PrivateField, ReadOnlyView, SharingControls, useHouseholdAccess } from '../sharing';

export function AppliancesWebChrome({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <AppliancesWebChromeProvider
      value={{
        PageHeader,
        FormError,
        SelectField,
        TextField,
        TextAreaField,
        DateField,
        FileField,
        CheckboxField,
        WebLink,
        DetailList,
        Dialog,
        ConfirmDialog,
        ChoicePills,
        DataTable,
        StateMessage,
        IconTile,
        NotFoundView,
        PrivateField,
        ReadOnlyView,
        SharingControls,
        AddDocumentCard,
        DocumentList,
        ReminderCard,
        AddTaskCard,
        TaskList,
        IssueDialog,
        IssueList,
        RepairList,
        createLayoutStyles: createWebLayoutStyles,
        showToast,
        useNavigation,
        useServiceAction,
        services,
        useHouseholdAccess,
        getCurrencyOptions,
        toFileUpload,
        useStoredFile,
      }}
    >
      {children}
    </AppliancesWebChromeProvider>
  );
}
