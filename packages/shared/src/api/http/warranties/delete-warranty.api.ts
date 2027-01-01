import type { AxiosInstance } from 'axios';
import { WARRANTIES_ENDPOINTS } from '../../constants';

export async function deleteWarrantyApi(client: AxiosInstance, id: string): Promise<void> {
  await client.delete(WARRANTIES_ENDPOINTS.remove(id));
}
