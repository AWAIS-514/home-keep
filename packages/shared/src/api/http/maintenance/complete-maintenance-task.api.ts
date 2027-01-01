import type { AxiosInstance } from 'axios';
import { MAINTENANCE_ENDPOINTS } from '../../constants';
import type { BackendMaintenanceTaskDto } from '../types';

export interface CompleteMaintenanceTaskApiInput {
  completedAt?: string;
  cost?: string | number | null;
  currency?: string;
  note?: string | null;
}

export async function completeMaintenanceTaskApi(
  client: AxiosInstance,
  id: string,
  payload: CompleteMaintenanceTaskApiInput,
): Promise<{ task: BackendMaintenanceTaskDto; nextTask?: BackendMaintenanceTaskDto | null }> {
  const { data } = await client.post<{
    task: BackendMaintenanceTaskDto;
    nextTask?: BackendMaintenanceTaskDto | null;
  }>(MAINTENANCE_ENDPOINTS.completeTask(id), payload);
  return data;
}
