import type { AxiosInstance } from 'axios';
import { DOCUMENTS_ENDPOINTS } from '../../constants';

export async function downloadDocumentApi(
  client: AxiosInstance,
  id: string,
): Promise<{ content: ArrayBuffer; mimeType: string }> {
  const response = await client.get<ArrayBuffer>(DOCUMENTS_ENDPOINTS.download(id), {
    responseType: 'arraybuffer',
  });
  const mimeType =
    (response.headers['content-type'] as string | undefined) || 'application/octet-stream';
  return { content: response.data, mimeType };
}
