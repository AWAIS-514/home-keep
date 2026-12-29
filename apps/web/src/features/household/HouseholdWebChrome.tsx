import React from 'react';

import { HouseholdWebChromeProvider } from '@homekeep/features';

import {
  CheckboxField,
  ChoicePills,
  ConfirmDialog,
  DataTable,
  DetailList,
  Dialog,
  FormError,
  PageHeader,
  PageLoading,
  SectionCard,
  SelectField,
  TextField,
} from '../../components';
import { showToast } from '../../core/feedback';
import { useNavigation } from '../../core/navigation';
import { services, useServiceAction } from '../../core/services';
import { createWebLayoutStyles } from '../../styles/layout.styles';
import { NotFoundView } from '../not-found';

export function HouseholdWebChrome({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <HouseholdWebChromeProvider
      value={{
        PageHeader,
        FormError,
        SelectField,
        TextField,
        CheckboxField,
        Dialog,
        ConfirmDialog,
        ChoicePills,
        DataTable,
        DetailList,
        SectionCard,
        PageLoading,
        NotFoundView,
        createLayoutStyles: createWebLayoutStyles,
        showToast,
        copyText: (text) => navigator.clipboard.writeText(text),
        invitationOrigin: window.location.origin,
        useNavigation,
        useServiceAction,
        services,
      }}
    >
      {children}
    </HouseholdWebChromeProvider>
  );
}
