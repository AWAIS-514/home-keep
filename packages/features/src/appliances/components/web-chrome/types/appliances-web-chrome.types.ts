import type React from 'react';
import type { ServiceRun } from '../../../../service-run.types';
import type { HomeKeepServices, OwnedRecord, StoredFile, FileUpload } from '@homekeep/shared';
import type { AppliancesNavigate } from './appliances-navigate.types';

export interface AppliancesWebChrome {
  PageHeader: React.ComponentType<any>;
  FormError: React.ComponentType<any>;
  SelectField: React.ComponentType<any>;
  TextField: React.ComponentType<any>;
  TextAreaField: React.ComponentType<any>;
  DateField: React.ComponentType<any>;
  FileField: React.ComponentType<any>;
  CheckboxField: React.ComponentType<any>;
  WebLink: React.ComponentType<any>;
  DetailList: React.ComponentType<any>;
  Dialog: React.ComponentType<any>;
  ConfirmDialog: React.ComponentType<any>;
  ChoicePills: React.ComponentType<any>;
  DataTable: React.ComponentType<any>;
  StateMessage: React.ComponentType<any>;
  IconTile: React.ComponentType<any>;
  NotFoundView: React.ComponentType<any>;
  PrivateField: React.ComponentType<any>;
  ReadOnlyView: React.ComponentType<any>;
  SharingControls: React.ComponentType<any>;
  AddDocumentCard: React.ComponentType<any>;
  DocumentList: React.ComponentType<any>;
  ReminderCard: React.ComponentType<any>;
  AddTaskCard: React.ComponentType<any>;
  TaskList: React.ComponentType<any>;
  IssueDialog: React.ComponentType<any>;
  IssueList: React.ComponentType<any>;
  RepairList: React.ComponentType<any>;
  createLayoutStyles: (palette: any) => any;
  showToast: (message: string) => void;
  useNavigation: () => AppliancesNavigate;
  useServiceAction: () => {
    run: ServiceRun;
    errorMsg: string;
    isPending: boolean;
  };
  services: HomeKeepServices;
  useHouseholdAccess: () => { canEdit: (record: OwnedRecord) => boolean };
  getCurrencyOptions: () => readonly { value: string; label: string }[];
  toFileUpload: (file: File) => Promise<FileUpload>;

  useStoredFile: (
    fileId: string | undefined,
    open: () => Promise<StoredFile>,
  ) => { url: string; errorMsg: string };
}
