import type React from 'react';
import type { ServiceRun } from '../../../../service-run.types';
import type { HomeKeepServices } from '@homekeep/shared';

export interface RemindersWebChrome {
  FormError: React.ComponentType<any>;
  SelectField: React.ComponentType<any>;
  createLayoutStyles: (palette: any) => any;
  showToast: (message: string) => void;
  useServiceAction: () => {
    run: ServiceRun;
    errorMsg: string;
    isPending: boolean;
  };
  services: HomeKeepServices;
}
