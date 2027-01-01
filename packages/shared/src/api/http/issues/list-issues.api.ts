import type { AxiosInstance } from 'axios';
import { ISSUES_ENDPOINTS } from '../../constants';
import type { BackendIssueDto, PaginatedResponse } from '../types';

export async function listIssuesApi(
  client: AxiosInstance,
  params?: {
    page?: number;
    limit?: number;
    applianceId?: string;
    status?: BackendIssueDto['status'];
    q?: string;
  },
): Promise<PaginatedResponse<BackendIssueDto>> {
  const { data } = await client.get<PaginatedResponse<BackendIssueDto>>(
    ISSUES_ENDPOINTS.list,
    { params },
  );
  return data;
}
