import type { AxiosInstance } from 'axios';
import { DOCUMENTS_ENDPOINTS } from '../../constants';
import type { BackendDocumentDto } from '../types';

export interface UploadDocumentApiInput {
  title: string;
  documentType: BackendDocumentDto['documentType'];
  applianceId?: string;
  purchaseId?: string;
  warrantyId?: string;
  repairLogId?: string;
  fileName: string;
  content: ArrayBuffer;
  mimeType?: string;
}

export async function uploadDocumentApi(
  client: AxiosInstance,
  input: UploadDocumentApiInput,
): Promise<BackendDocumentDto> {
  const form = new FormData();
  const blobOptions: Record<string, unknown> = {
    type: input.mimeType ?? 'application/octet-stream',
    lastModified: Date.now(),
  };
  const blob = new Blob([new Uint8Array(input.content) as unknown as Blob], blobOptions as never);
  (form as unknown as { append: (key: string, value: unknown, filename?: string) => void }).append(
    'file',
    blob,
    input.fileName,
  );
  form.append('title', input.title);
  form.append('documentType', input.documentType);
  if (input.applianceId) form.append('applianceId', input.applianceId);
  if (input.purchaseId) form.append('purchaseId', input.purchaseId);
  if (input.warrantyId) form.append('warrantyId', input.warrantyId);
  if (input.repairLogId) form.append('repairLogId', input.repairLogId);

  const { data } = await client.post<{ document: BackendDocumentDto }>(
    DOCUMENTS_ENDPOINTS.upload,
    form,
  );
  return data.document;
}
