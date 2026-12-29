import type React from 'react';
import type { CsvCell, HomeKeepServices, ReportDocument } from '@homekeep/shared';

export interface ReportsWebChrome {
  PageHeader: React.ComponentType<any>;
  FormError: React.ComponentType<any>;
  SelectField: React.ComponentType<any>;
  DateField: React.ComponentType<any>;
  ChoicePills: React.ComponentType<any>;
  DataTable: React.ComponentType<any>;
  SectionCard: React.ComponentType<any>;
  StateMessage: React.ComponentType<any>;
  createLayoutStyles: (palette: any) => any;
  showToast: (message: string) => void;
  downloadCsv: (fileName: string, rows: CsvCell[][]) => void;
  downloadPdf: (fileName: string, report: ReportDocument) => boolean;
  services: HomeKeepServices;
}
