import type React from 'react';
import type { ServiceRun } from '../../../../service-run.types';
import type { HomeKeepServices, OwnedRecord, FileUpload } from '@homekeep/shared';
import type { PurchasesNavigate } from './purchases-navigate.types';

export interface PurchasesWebChrome {
  PageHeader: React.ComponentType<any>;
  FormError: React.ComponentType<any>;
  SelectField: React.ComponentType<any>;
  TextField: React.ComponentType<any>;
  DateField: React.ComponentType<any>;
  FileField: React.ComponentType<any>;
  WebLink: React.ComponentType<any>;
  DetailList: React.ComponentType<any>;
  Dialog: React.ComponentType<any>;
  ChoicePills: React.ComponentType<any>;
  DataTable: React.ComponentType<any>;
  StateMessage: React.ComponentType<any>;
  SectionCard: React.ComponentType<any>;
  NotFoundView: React.ComponentType<any>;
  PrivateField: React.ComponentType<any>;
  ReadOnlyView: React.ComponentType<any>;
  SharingControls: React.ComponentType<any>;
  AddDocumentCard: React.ComponentType<any>;
  DocumentList: React.ComponentType<any>;
  createLayoutStyles: (palette: any) => any;
  showToast: (message: string) => void;
  downloadCsv: (fileName: string, rows: (string | number | undefined)[][]) => void;
  useNavigation: () => PurchasesNavigate;
  useServiceAction: () => {
    run: ServiceRun;
    errorMsg: string;
    isPending: boolean;
  };
  services: HomeKeepServices;
  useHouseholdAccess: () => { canEdit: (record: OwnedRecord) => boolean };
  getCurrencyOptions: () => readonly { value: string; label: string }[];
  toFileUpload: (file: File) => Promise<FileUpload>;
  categorySuggestions: readonly string[];
  roomSuggestions: readonly string[];
}
