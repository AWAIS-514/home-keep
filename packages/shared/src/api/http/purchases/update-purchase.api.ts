import type { AxiosInstance } from 'axios';
import { PURCHASES_ENDPOINTS } from '../../constants';
import type { BackendPurchaseDto } from '../types';

export async function updatePurchaseApi(
  client: AxiosInstance,
  id: string,
  patch: Record<string, unknown>,
): Promise<BackendPurchaseDto> {
  const { data } = await client.patch<{ purchase: BackendPurchaseDto }>(
    PURCHASES_ENDPOINTS.update(id),
    patch,
  );
  return data.purchase;
}
