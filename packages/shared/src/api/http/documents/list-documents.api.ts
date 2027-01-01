import type { AxiosInstance } from 'axios';
import { DOCUMENTS_ENDPOINTS } from '../../constants';
import type { BackendDocumentDto, PaginatedResponse } from '../types';

export async function listDocumentsApi(
  client: AxiosInstance,
  params?: {
    page?: number;
    limit?: number;
    documentType?: string;
    applianceId?: string;
    purchaseId?: string;
  },
): Promise<PaginatedResponse<BackendDocumentDto>> {
  const { data } = await client.get<PaginatedResponse<BackendDocumentDto>>(
    DOCUMENTS_ENDPOINTS.list,
    { params },
  );
  return data;
}
