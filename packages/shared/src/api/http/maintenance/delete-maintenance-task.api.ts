import type { AxiosInstance } from 'axios';
import { MAINTENANCE_ENDPOINTS } from '../../constants';

export async function deleteMaintenanceTaskApi(
  client: AxiosInstance,
  id: string,
): Promise<void> {
  await client.delete(MAINTENANCE_ENDPOINTS.removeTask(id));
}
