import type { AxiosInstance } from 'axios';
import { REPAIRS_ENDPOINTS } from '../../constants';

export async function deleteRepairApi(client: AxiosInstance, id: string): Promise<void> {
  await client.delete(REPAIRS_ENDPOINTS.remove(id));
}
