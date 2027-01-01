import type { AxiosInstance } from 'axios';
import { APPLIANCES_ENDPOINTS } from '../../constants';

export async function downloadApplianceImageApi(
  client: AxiosInstance,
  id: string,
): Promise<{ content: ArrayBuffer; mimeType: string }> {
  const response = await client.get<ArrayBuffer>(APPLIANCES_ENDPOINTS.image(id), {
    responseType: 'arraybuffer',
  });
  const mimeType =
    (response.headers['content-type'] as string | undefined) || 'image/jpeg';
  return { content: response.data, mimeType };
}
