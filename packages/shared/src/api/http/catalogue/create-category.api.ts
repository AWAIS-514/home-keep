import type { AxiosInstance } from 'axios';
import { CATALOGUE_ENDPOINTS } from '../../constants';
import type { BackendCatalogueCategoryDto } from '../types';

export async function createCategoryApi(
  client: AxiosInstance,
  name: string,
): Promise<BackendCatalogueCategoryDto> {
  const { data } = await client.post<{ category: BackendCatalogueCategoryDto }>(
    CATALOGUE_ENDPOINTS.categories,
    { name },
  );
  return data.category;
}
