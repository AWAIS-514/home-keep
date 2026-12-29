import type { DocumentType } from '@homekeep/shared';

export const DOCUMENT_TYPE_LABELS: Readonly<Record<DocumentType, string>> = {
  receipt: 'Receipt',
  invoice: 'Invoice',
  warranty_certificate: 'Warranty certificate',
  manual: 'Manual',
  installation_guide: 'Installation guide',
  service_report: 'Service report',
};

export const DOCUMENT_TYPE_OPTIONS = (Object.keys(DOCUMENT_TYPE_LABELS) as DocumentType[]).map(
  (value) => ({ value, label: DOCUMENT_TYPE_LABELS[value] }),
);
