import type React from 'react';
import type { ServiceRun } from '../../../../service-run.types';
import type { HomeKeepServices } from '@homekeep/shared';
import type { NotificationsNavigate } from './notifications-navigate.types';

export interface NotificationsWebChrome {
  PageHeader: React.ComponentType<any>;
  FormError: React.ComponentType<any>;
  WebLink: React.ComponentType<any>;
  StateMessage: React.ComponentType<any>;
  ReminderList: React.ComponentType<any>;
  createLayoutStyles: (palette: any) => any;
  showToast: (message: string) => void;
  useNavigation: () => NotificationsNavigate;
  useServiceAction: () => {
    run: ServiceRun;
    errorMsg: string;
    isPending: boolean;
  };
  services: HomeKeepServices;
}
