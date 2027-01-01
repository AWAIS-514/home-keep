import type { AxiosInstance } from 'axios';
import { MAINTENANCE_ENDPOINTS } from '../../constants';
import type { BackendMaintenanceTaskDto, PaginatedResponse } from '../types';

export async function listMaintenanceTasksApi(
  client: AxiosInstance,
  params?: {
    page?: number;
    limit?: number;
    applianceId?: string;
    status?: BackendMaintenanceTaskDto['status'];
    scheduleType?: BackendMaintenanceTaskDto['scheduleType'];
    dueBefore?: string;
    dueAfter?: string;
  },
): Promise<PaginatedResponse<BackendMaintenanceTaskDto>> {
  const { data } = await client.get<PaginatedResponse<BackendMaintenanceTaskDto>>(
    MAINTENANCE_ENDPOINTS.listTasks,
    { params },
  );
  return data;
}
