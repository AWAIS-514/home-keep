import type { AxiosInstance } from 'axios';
import { CATALOGUE_ENDPOINTS } from '../../constants';
import type { BackendCatalogueCategoryDto } from '../types';

export async function listCategoriesApi(
  client: AxiosInstance,
): Promise<BackendCatalogueCategoryDto[]> {
  const { data } = await client.get<
    BackendCatalogueCategoryDto[] | { items: BackendCatalogueCategoryDto[] }
  >(CATALOGUE_ENDPOINTS.categories);
  return Array.isArray(data) ? data : data.items;
}
