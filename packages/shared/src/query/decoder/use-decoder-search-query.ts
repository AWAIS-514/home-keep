import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { AxiosInstance } from 'axios';
import { mapBackendDecoderCode, searchDecoderApi } from '../../api/http';
import { decoderKeys } from '../query-keys';

export function useDecoderSearchQuery(
  client: AxiosInstance,
  params: {
    code?: string;
    q?: string;
    brandId?: string;
    categoryId?: string;
    catalogueModelId?: string;
    model?: string;
    page?: number;
    limit?: number;
  },
) {
  return useQuery({
    queryKey: decoderKeys.search(params),
    queryFn: async () => {
      const res = await searchDecoderApi(client, params);
      return {
        items: res.items.map(mapBackendDecoderCode),
        pagination: res.pagination,
      };
    },
    placeholderData: keepPreviousData,
  });
}
