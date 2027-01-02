import type { AxiosInstance } from 'axios';
import { DOCUMENTS_ENDPOINTS } from '../../constants';
import type { BackendDocumentDto } from '../types';

export interface CreateManualLinkApiInput {
  applianceId?: string;
  title: string;
  externalUrl: string;
}

export async function createManualLinkApi(
  client: AxiosInstance,
  payload: CreateManualLinkApiInput,
): Promise<BackendDocumentDto> {
  const { data } = await client.post<{ document: BackendDocumentDto }>(
    DOCUMENTS_ENDPOINTS.manualLink,
    payload,
  );
  return data.document;
}
