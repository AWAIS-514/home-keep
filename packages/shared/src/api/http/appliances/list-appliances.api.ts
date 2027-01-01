import type { AxiosInstance } from 'axios';
import { APPLIANCES_ENDPOINTS } from '../../constants';
import type { BackendApplianceDto, PaginatedResponse } from '../types';

export async function listAppliancesApi(
  client: AxiosInstance,
  params?: { page?: number; limit?: number; q?: string; status?: string },
): Promise<PaginatedResponse<BackendApplianceDto>> {
  const { data } = await client.get<PaginatedResponse<BackendApplianceDto>>(
    APPLIANCES_ENDPOINTS.list,
    { params },
  );
  return data;
}
