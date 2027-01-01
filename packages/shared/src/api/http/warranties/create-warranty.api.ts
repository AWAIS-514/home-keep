import type { AxiosInstance } from 'axios';
import { WARRANTIES_ENDPOINTS } from '../../constants';
import type { BackendWarrantyDto } from '../types';

export async function createWarrantyApi(
  client: AxiosInstance,
  input: Record<string, unknown>,
): Promise<BackendWarrantyDto> {
  const { data } = await client.post<{ warranty: BackendWarrantyDto }>(
    WARRANTIES_ENDPOINTS.create,
    input,
  );
  return data.warranty;
}
