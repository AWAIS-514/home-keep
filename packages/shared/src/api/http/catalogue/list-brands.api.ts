import type { AxiosInstance } from 'axios';
import { CATALOGUE_ENDPOINTS } from '../../constants';
import type { BackendCatalogueBrandDto } from '../types';

export async function listBrandsApi(
  client: AxiosInstance,
): Promise<BackendCatalogueBrandDto[]> {
  const { data } = await client.get<
    BackendCatalogueBrandDto[] | { items: BackendCatalogueBrandDto[] }
  >(CATALOGUE_ENDPOINTS.brands);
  return Array.isArray(data) ? data : data.items;
}
