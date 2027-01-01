import type { AxiosInstance } from 'axios';
import { WARRANTIES_ENDPOINTS } from '../../constants';
import type { BackendWarrantyDto } from '../types';

export async function updateWarrantyApi(
  client: AxiosInstance,
  id: string,
  patch: Record<string, unknown>,
): Promise<BackendWarrantyDto> {
  const { data } = await client.patch<{ warranty: BackendWarrantyDto }>(
    WARRANTIES_ENDPOINTS.update(id),
    patch,
  );
  return data.warranty;
}
