import type React from 'react';
import type { ServiceRun } from '../../../../service-run.types';
import type { HomeKeepServices } from '@homekeep/shared';
import type { HouseholdNavigate } from './household-navigate.types';

export interface HouseholdWebChrome {
  PageHeader: React.ComponentType<any>;
  FormError: React.ComponentType<any>;
  SelectField: React.ComponentType<any>;
  TextField: React.ComponentType<any>;
  CheckboxField: React.ComponentType<any>;
  Dialog: React.ComponentType<any>;
  ConfirmDialog: React.ComponentType<any>;
  ChoicePills: React.ComponentType<any>;
  DataTable: React.ComponentType<any>;
  DetailList: React.ComponentType<any>;
  SectionCard: React.ComponentType<any>;
  PageLoading: React.ComponentType<any>;
  NotFoundView: React.ComponentType<any>;
  createLayoutStyles: (palette: any) => any;
  showToast: (message: string) => void;
  copyText: (text: string) => Promise<void>;
  invitationOrigin: string;
  useNavigation: () => HouseholdNavigate;
  useServiceAction: () => {
    run: ServiceRun;
    errorMsg: string;
    setErrorMsg: (message: string) => void;
    isPending: boolean;
  };
  services: HomeKeepServices;
}
