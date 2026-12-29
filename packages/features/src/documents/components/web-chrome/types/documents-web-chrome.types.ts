import type React from 'react';
import type { ServiceRun } from '../../../../service-run.types';
import type { HomeKeepServices, OwnedRecord, StoredFile, FileUpload } from '@homekeep/shared';

export interface DocumentsWebChrome {
  PageHeader: React.ComponentType<any>;
  FormError: React.ComponentType<any>;
  SelectField: React.ComponentType<any>;
  TextField: React.ComponentType<any>;
  FileField: React.ComponentType<any>;
  WebLink: React.ComponentType<any>;
  Dialog: React.ComponentType<any>;
  ConfirmDialog: React.ComponentType<any>;
  ChoicePills: React.ComponentType<any>;
  StateMessage: React.ComponentType<any>;
  PrivateField: React.ComponentType<any>;
  SharingControls: React.ComponentType<any>;
  createLayoutStyles: (palette: any) => any;
  showToast: (message: string) => void;
  downloadStoredFile: (fileName: string, file: StoredFile) => void;
  toFileUpload: (file: File) => Promise<FileUpload>;
  useStoredFile: (
    fileId: string | undefined,
    open: () => Promise<StoredFile>,
  ) => { url: string; errorMsg: string };
  useServiceAction: () => {
    run: ServiceRun;
    errorMsg: string;
    setErrorMsg: (message: string) => void;
    isPending: boolean;
  };
  services: HomeKeepServices;
  useHouseholdAccess: () => { canEdit: (record: OwnedRecord) => boolean };
}
