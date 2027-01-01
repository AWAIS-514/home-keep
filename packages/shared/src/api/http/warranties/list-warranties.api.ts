import type { AxiosInstance } from 'axios';
import { WARRANTIES_ENDPOINTS } from '../../constants';
import type { BackendWarrantyDto, PaginatedResponse } from '../types';

export async function listWarrantiesApi(
  client: AxiosInstance,
  params?: { page?: number; limit?: number; applianceId?: string },
): Promise<PaginatedResponse<BackendWarrantyDto>> {
  const { data } = await client.get<PaginatedResponse<BackendWarrantyDto>>(
    WARRANTIES_ENDPOINTS.list,
    { params },
  );
  return data;
}
