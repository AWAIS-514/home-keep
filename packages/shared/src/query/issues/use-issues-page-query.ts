import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { AxiosInstance } from 'axios';
import type { BackendIssueDto } from '../../api/http';
import { listIssuesApi, mapBackendIssue } from '../../api/http';
import { issuesKeys } from '../query-keys';

export function useIssuesPageQuery(
  client: AxiosInstance,
  params: {
    page?: number;
    limit?: number;
    applianceId?: string;
    status?: BackendIssueDto['status'];
    q?: string;
  },
) {
  return useQuery({
    queryKey: issuesKeys.list(params),
    queryFn: async () => {
      const res = await listIssuesApi(client, params);
      return {
        items: res.items.map((item) => mapBackendIssue(item)),
        pagination: res.pagination,
      };
    },
    placeholderData: keepPreviousData,
  });
}
