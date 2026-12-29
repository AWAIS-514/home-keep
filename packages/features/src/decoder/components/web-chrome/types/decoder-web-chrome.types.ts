import type React from 'react';
import type { ServiceRun } from '../../../../service-run.types';
import type { HomeKeepServices, OwnedRecord } from '@homekeep/shared';
import type { DecoderNavigate } from './decoder-navigate.types';

export interface DecoderWebChrome {
  PageHeader: React.ComponentType<any>;
  FormError: React.ComponentType<any>;
  Icon: React.ComponentType<any>;
  SectionCard: React.ComponentType<any>;
  SelectField: React.ComponentType<any>;
  TextField: React.ComponentType<any>;
  TextAreaField: React.ComponentType<any>;
  WebLink: React.ComponentType<any>;
  DetailList: React.ComponentType<any>;
  Dialog: React.ComponentType<any>;
  ChoicePills: React.ComponentType<any>;
  createLayoutStyles: (palette: any) => any;
  showToast: (message: string) => void;
  useNavigation: () => DecoderNavigate;
  useServiceAction: () => {
    run: ServiceRun;
    errorMsg: string;
    isPending: boolean;
  };
  services: HomeKeepServices;
  useCanEditIssue: () => (record: OwnedRecord) => boolean;
}
