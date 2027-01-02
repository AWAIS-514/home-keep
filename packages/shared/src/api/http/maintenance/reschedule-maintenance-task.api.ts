import type { AxiosInstance } from 'axios';
import { MAINTENANCE_ENDPOINTS } from '../../constants';
import type { BackendMaintenanceTaskDto } from '../types';

export async function rescheduleMaintenanceTaskApi(
  client: AxiosInstance,
  id: string,
  payload: { dueAt: string; note?: string | null },
): Promise<BackendMaintenanceTaskDto> {
  const { data } = await client.post<{ task: BackendMaintenanceTaskDto }>(
    MAINTENANCE_ENDPOINTS.rescheduleTask(id),
    payload,
  );
  return data.task;
}
