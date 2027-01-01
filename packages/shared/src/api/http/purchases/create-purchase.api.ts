import type { AxiosInstance } from 'axios';
import { PURCHASES_ENDPOINTS } from '../../constants';
import type { BackendPurchaseDto } from '../types';

export async function createPurchaseApi(
  client: AxiosInstance,
  input: Record<string, unknown>,
): Promise<BackendPurchaseDto> {
  const { data } = await client.post<{ purchase: BackendPurchaseDto }>(
    PURCHASES_ENDPOINTS.create,
    input,
  );
  return data.purchase;
}
