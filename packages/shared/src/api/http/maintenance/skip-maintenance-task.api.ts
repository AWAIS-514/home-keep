import type { AxiosInstance } from 'axios';
import { MAINTENANCE_ENDPOINTS } from '../../constants';
import type { BackendMaintenanceTaskDto } from '../types';

export async function skipMaintenanceTaskApi(
  client: AxiosInstance,
  id: string,
  payload: { note?: string | null },
): Promise<{ task: BackendMaintenanceTaskDto; nextTask?: BackendMaintenanceTaskDto | null }> {
  const { data } = await client.post<{
    task: BackendMaintenanceTaskDto;
    nextTask?: BackendMaintenanceTaskDto | null;
  }>(MAINTENANCE_ENDPOINTS.skipTask(id), payload);
  return data;
}
