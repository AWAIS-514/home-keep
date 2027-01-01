export interface BackendDocumentDto {
  id: string;
  userId: string;
  purchaseId: string | null;
  applianceId: string | null;
  warrantyId: string | null;
  documentType:
    | 'receipt'
    | 'invoice'
    | 'warranty_certificate'
    | 'manual'
    | 'installation_guide'
    | 'service_report'
    | 'other';
  title: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  isPublicLink: boolean;
  externalUrl: string | null;
  uploadedAt: string;
  updatedAt: string;
}
