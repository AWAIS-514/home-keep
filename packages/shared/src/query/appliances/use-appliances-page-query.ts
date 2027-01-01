import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { AxiosInstance } from 'axios';
import { listAppliancesApi, mapBackendAppliance } from '../../api/http';
import { appliancesKeys } from '../query-keys';

export function useAppliancesPageQuery(
  client: AxiosInstance,
  params: { page?: number; limit?: number; q?: string; status?: string },
) {
  return useQuery({
    queryKey: appliancesKeys.list(params),
    queryFn: async () => {
      const res = await listAppliancesApi(client, params);
      return {
        items: res.items.map((item) => mapBackendAppliance(item)),
        pagination: res.pagination,
      };
    },
    placeholderData: keepPreviousData,
  });
}
