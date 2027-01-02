import type { AxiosInstance } from 'axios';
import { CATALOGUE_ENDPOINTS } from '../../constants';
import type { BackendCatalogueModelDto } from '../types';

export async function createModelApi(
  client: AxiosInstance,
  payload: {
    brandId: string;
    categoryId?: string | null;
    name: string;
    modelNumber?: string | null;
  },
): Promise<BackendCatalogueModelDto> {
  const { data } = await client.post<{ model: BackendCatalogueModelDto }>(
    CATALOGUE_ENDPOINTS.models,
    payload,
  );
  return data.model;
}
