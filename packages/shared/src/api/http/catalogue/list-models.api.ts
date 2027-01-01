import type { AxiosInstance } from 'axios';
import { CATALOGUE_ENDPOINTS } from '../../constants';
import type { BackendCatalogueModelDto, PaginatedResponse } from '../types';

export async function listModelsApi(
  client: AxiosInstance,
  params?: { brandId?: string; categoryId?: string; q?: string; page?: number; limit?: number },
): Promise<PaginatedResponse<BackendCatalogueModelDto>> {
  const { data } = await client.get<PaginatedResponse<BackendCatalogueModelDto>>(
    CATALOGUE_ENDPOINTS.models,
    { params },
  );
  return data;
}
