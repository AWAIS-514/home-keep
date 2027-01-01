import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { AxiosInstance } from 'axios';
import { listDocumentsApi, mapBackendDocument } from '../../api/http';
import { documentsKeys } from '../query-keys';

export function useDocumentsPageQuery(
  client: AxiosInstance,
  params: {
    page?: number;
    limit?: number;
    documentType?: string;
    applianceId?: string;
    purchaseId?: string;
  },
) {
  return useQuery({
    queryKey: documentsKeys.list(params),
    queryFn: async () => {
      const res = await listDocumentsApi(client, params);
      return {
        items: res.items.map((item) => mapBackendDocument(item)),
        pagination: res.pagination,
      };
    },
    placeholderData: keepPreviousData,
  });
}
