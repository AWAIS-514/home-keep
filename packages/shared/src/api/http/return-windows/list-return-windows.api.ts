import type { AxiosInstance } from 'axios';
import { RETURN_WINDOWS_ENDPOINTS } from '../../constants';
import type { BackendReturnWindowDto, PaginatedResponse } from '../types';

export async function listReturnWindowsApi(
  client: AxiosInstance,
  params?: { page?: number; limit?: number; purchaseId?: string },
): Promise<PaginatedResponse<BackendReturnWindowDto>> {
  const { data } = await client.get<PaginatedResponse<BackendReturnWindowDto>>(
    RETURN_WINDOWS_ENDPOINTS.list,
    { params },
  );
  return data;
}
