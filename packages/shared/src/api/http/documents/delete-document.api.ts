import type { AxiosInstance } from 'axios';
import { DOCUMENTS_ENDPOINTS } from '../../constants';

export async function deleteDocumentApi(client: AxiosInstance, id: string): Promise<void> {
  await client.delete(DOCUMENTS_ENDPOINTS.remove(id));
}
