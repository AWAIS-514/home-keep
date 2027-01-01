import type { AxiosInstance } from 'axios';
import { APPLIANCES_ENDPOINTS } from '../../constants';

export async function deleteApplianceImageApi(client: AxiosInstance, id: string): Promise<void> {
  await client.delete(APPLIANCES_ENDPOINTS.image(id));
}
