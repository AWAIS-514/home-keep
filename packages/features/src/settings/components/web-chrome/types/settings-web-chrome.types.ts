import type React from 'react';
import type { ServiceRun } from '../../../../service-run.types';
import type { HomeKeepServices } from '@homekeep/shared';
import type { SettingsNavigate } from './settings-navigate.types';

export interface SettingsWebChrome {
  PageHeader: React.ComponentType<any>;
  FormError: React.ComponentType<any>;
  SelectField: React.ComponentType<any>;
  TextField: React.ComponentType<any>;
  TextAreaField: React.ComponentType<any>;
  DateField: React.ComponentType<any>;
  CheckboxField: React.ComponentType<any>;
  Dialog: React.ComponentType<any>;
  ChoicePills: React.ComponentType<any>;
  DataTable: React.ComponentType<any>;
  StateMessage: React.ComponentType<any>;
  NotFoundView: React.ComponentType<any>;
  createLayoutStyles: (palette: any) => any;
  showToast: (message: string) => void;
  downloadJson: (fileName: string, data: unknown) => void;
  useNavigation: () => SettingsNavigate;
  useServiceAction: () => {
    run: ServiceRun;
    errorMsg: string;
    setErrorMsg: (message: string) => void;
    isPending: boolean;
  };
  services: HomeKeepServices;
}
