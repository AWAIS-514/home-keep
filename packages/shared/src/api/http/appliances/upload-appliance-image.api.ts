import type { AxiosInstance } from 'axios';
import { APPLIANCES_ENDPOINTS } from '../../constants';

export async function uploadApplianceImageApi(
  client: AxiosInstance,
  id: string,
  fileName: string,
  content: ArrayBuffer,
  mimeType = 'image/jpeg',
): Promise<void> {
  const form = new FormData();
  const blobOptions: Record<string, unknown> = {
    type: mimeType,
    lastModified: Date.now(),
  };
  const blob = new Blob([new Uint8Array(content) as unknown as Blob], blobOptions as never);
  (form as unknown as { append: (key: string, value: unknown, filename?: string) => void }).append(
    'file',
    blob,
    fileName,
  );
  await client.post(APPLIANCES_ENDPOINTS.uploadImage(id), form);
}
