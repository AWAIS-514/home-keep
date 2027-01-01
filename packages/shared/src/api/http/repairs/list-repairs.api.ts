import type { AxiosInstance } from 'axios';
import { REPAIRS_ENDPOINTS } from '../../constants';
import type { BackendRepairDto, PaginatedResponse } from '../types';

export async function listRepairsApi(
  client: AxiosInstance,
  params?: {
    page?: number;
    limit?: number;
    applianceId?: string;
    issueId?: string;
    status?: BackendRepairDto['status'];
  },
): Promise<PaginatedResponse<BackendRepairDto>> {
  const { data } = await client.get<PaginatedResponse<BackendRepairDto>>(
    REPAIRS_ENDPOINTS.list,
    { params },
  );
  return data;
}
