import type React from 'react';
import type { ServiceRun } from '../../../../service-run.types';
import type { HomeKeepServices, OwnedRecord } from '@homekeep/shared';
import type { CareNavigate } from './care-navigate.types';

export interface CareWebChrome {
  PageHeader: React.ComponentType<any>;
  FormError: React.ComponentType<any>;
  SelectField: React.ComponentType<any>;
  TextField: React.ComponentType<any>;
  TextAreaField: React.ComponentType<any>;
  DateField: React.ComponentType<any>;
  Dialog: React.ComponentType<any>;
  ChoicePills: React.ComponentType<any>;
  StateMessage: React.ComponentType<any>;
  createLayoutStyles: (palette: any) => any;
  showToast: (message: string) => void;
  useNavigation: () => CareNavigate;
  useServiceAction: () => {
    run: ServiceRun;
    errorMsg: string;
    isPending: boolean;
  };
  services: HomeKeepServices;
  useHouseholdAccess: () => { canEdit: (record: OwnedRecord) => boolean };
}
