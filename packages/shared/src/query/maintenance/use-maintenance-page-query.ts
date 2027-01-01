import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { AxiosInstance } from 'axios';
import type { BackendMaintenanceTaskDto } from '../../api/http';
import { listMaintenanceTasksApi, mapBackendMaintenanceTask } from '../../api/http';
import { maintenanceKeys } from '../query-keys';

export function useMaintenancePageQuery(
  client: AxiosInstance,
  params: {
    page?: number;
    limit?: number;
    applianceId?: string;
    status?: BackendMaintenanceTaskDto['status'];
    scheduleType?: BackendMaintenanceTaskDto['scheduleType'];
    dueBefore?: string;
    dueAfter?: string;
  },
) {
  return useQuery({
    queryKey: maintenanceKeys.list(params),
    queryFn: async () => {
      const res = await listMaintenanceTasksApi(client, params);
      return {
        items: res.items.map((item) => mapBackendMaintenanceTask(item)),
        pagination: res.pagination,
      };
    },
    placeholderData: keepPreviousData,
  });
}
