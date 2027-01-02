import type { AxiosInstance } from 'axios';
import { CATALOGUE_ENDPOINTS } from '../../constants';
import type { BackendCatalogueBrandDto } from '../types';

export async function createBrandApi(
  client: AxiosInstance,
  name: string,
): Promise<BackendCatalogueBrandDto> {
  const { data } = await client.post<{ brand: BackendCatalogueBrandDto }>(
    CATALOGUE_ENDPOINTS.brands,
    { name },
  );
  return data.brand;
}
