import React from 'react';

import { NotificationsWebChromeProvider } from '@homekeep/features';

import { FormError, PageHeader, StateMessage, WebLink } from '../../components';
import { showToast } from '../../core/feedback';
import { useNavigation } from '../../core/navigation';
import { services, useServiceAction } from '../../core/services';
import { createWebLayoutStyles } from '../../styles/layout.styles';
import { ReminderList } from '../reminders';

export function NotificationsWebChrome({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <NotificationsWebChromeProvider
      value={{
        PageHeader,
        FormError,
        WebLink,
        StateMessage,
        ReminderList,
        createLayoutStyles: createWebLayoutStyles,
        showToast,
        useNavigation,
        useServiceAction,
        services,
      }}
    >
      {children}
    </NotificationsWebChromeProvider>
  );
}
