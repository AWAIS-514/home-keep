import type { AxiosInstance } from 'axios';
import { MAINTENANCE_ENDPOINTS } from '../../constants';
import type { BackendMaintenanceTaskDto } from '../types';

export interface CreateMaintenanceTaskApiInput {
  applianceId: string;
  templateId?: string | null;
  title: string;
  notes?: string | null;
  scheduleType: BackendMaintenanceTaskDto['scheduleType'];
  intervalDays?: number | null;
  dueAt: string;
  estimatedCost?: string | number | null;
  currency?: string;
}

export async function createMaintenanceTaskApi(
  client: AxiosInstance,
  payload: CreateMaintenanceTaskApiInput,
): Promise<BackendMaintenanceTaskDto> {
  const { data } = await client.post<{ task: BackendMaintenanceTaskDto }>(
    MAINTENANCE_ENDPOINTS.createTask,
    payload,
  );
  return data.task;
}
