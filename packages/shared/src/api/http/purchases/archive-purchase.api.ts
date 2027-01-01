import type { AxiosInstance } from 'axios';
import { PURCHASES_ENDPOINTS } from '../../constants';
import type { BackendPurchaseDto } from '../types';

export async function archivePurchaseApi(
  client: AxiosInstance,
  id: string,
  archived: boolean,
): Promise<BackendPurchaseDto> {
  const { data } = await client.patch<{ purchase: BackendPurchaseDto }>(
    PURCHASES_ENDPOINTS.archive(id),
    { archived },
  );
  return data.purchase;
}
