import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { AxiosInstance } from 'axios';
import type { BackendRepairDto } from '../../api/http';
import { listRepairsApi, mapBackendRepair } from '../../api/http';
import { repairsKeys } from '../query-keys';

export function useRepairsPageQuery(
  client: AxiosInstance,
  params: {
    page?: number;
    limit?: number;
    applianceId?: string;
    issueId?: string;
    status?: BackendRepairDto['status'];
  },
) {
  return useQuery({
    queryKey: repairsKeys.list(params),
    queryFn: async () => {
      const res = await listRepairsApi(client, params);
      return {
        items: res.items.map((item) => mapBackendRepair(item)),
        pagination: res.pagination,
      };
    },
    placeholderData: keepPreviousData,
  });
}
