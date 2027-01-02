import type { AxiosInstance } from 'axios';
import { MAINTENANCE_ENDPOINTS } from '../../constants';
import type { BackendMaintenanceTaskDto } from '../types';

export interface UpdateMaintenanceTaskApiInput {
  title?: string;
  notes?: string | null;
  intervalDays?: number | null;
  dueAt?: string;
  estimatedCost?: string | number | null;
  currency?: string;
  status?: 'pending' | 'cancelled';
}

export async function updateMaintenanceTaskApi(
  client: AxiosInstance,
  id: string,
  payload: UpdateMaintenanceTaskApiInput,
): Promise<BackendMaintenanceTaskDto> {
  const { data } = await client.patch<{ task: BackendMaintenanceTaskDto }>(
    MAINTENANCE_ENDPOINTS.updateTask(id),
    payload,
  );
  return data.task;
}
