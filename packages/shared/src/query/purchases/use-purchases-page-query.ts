import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { AxiosInstance } from 'axios';
import { listPurchasesApi, mapBackendPurchase } from '../../api/http';
import { purchasesKeys } from '../query-keys';

export function usePurchasesPageQuery(
  client: AxiosInstance,
  params: { page?: number; limit?: number; q?: string; archived?: string },
) {
  return useQuery({
    queryKey: purchasesKeys.list(params),
    queryFn: async () => {
      const res = await listPurchasesApi(client, params);
      return {
        items: res.items.map((item) => mapBackendPurchase(item)),
        pagination: res.pagination,
      };
    },
    placeholderData: keepPreviousData,
  });
}
