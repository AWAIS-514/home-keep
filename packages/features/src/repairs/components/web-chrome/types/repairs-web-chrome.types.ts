import type React from 'react';
import type { ServiceRun } from '../../../../service-run.types';
import type { HomeKeepServices, OwnedRecord, FileUpload } from '@homekeep/shared';
import type { RepairsNavigate } from './repairs-navigate.types';

export interface RepairsWebChrome {
  PageHeader: React.ComponentType<any>;
  FormError: React.ComponentType<any>;
  SelectField: React.ComponentType<any>;
  TextField: React.ComponentType<any>;
  TextAreaField: React.ComponentType<any>;
  DateField: React.ComponentType<any>;
  FileField: React.ComponentType<any>;
  WebLink: React.ComponentType<any>;
  DetailList: React.ComponentType<any>;
  Dialog: React.ComponentType<any>;
  ConfirmDialog: React.ComponentType<any>;
  ChoicePills: React.ComponentType<any>;
  DataTable: React.ComponentType<any>;
  StateMessage: React.ComponentType<any>;
  NotFoundView: React.ComponentType<any>;
  ReadOnlyView: React.ComponentType<any>;
  AddDocumentCard: React.ComponentType<any>;
  DocumentList: React.ComponentType<any>;
  createLayoutStyles: (palette: any) => any;
  showToast: (message: string) => void;
  toFileUpload: (file: File) => Promise<FileUpload>;
  useNavigation: () => RepairsNavigate;
  useServiceAction: () => {
    run: ServiceRun;
    errorMsg: string;
    isPending: boolean;
  };
  services: HomeKeepServices;
  useHouseholdAccess: () => { canEdit: (record: OwnedRecord) => boolean };
  getCurrencyOptions: () => readonly { value: string; label: string }[];
}
