import type { AxiosInstance } from 'axios';
import { PURCHASES_ENDPOINTS } from '../../constants';
import type { BackendPurchaseDto, PaginatedResponse } from '../types';

export async function listPurchasesApi(
  client: AxiosInstance,
  params?: { page?: number; limit?: number; q?: string; archived?: string },
): Promise<PaginatedResponse<BackendPurchaseDto>> {
  const { data } = await client.get<PaginatedResponse<BackendPurchaseDto>>(
    PURCHASES_ENDPOINTS.list,
    { params },
  );
  return data;
}
