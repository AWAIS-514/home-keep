import type { AxiosInstance } from 'axios';
import { APPLIANCES_ENDPOINTS } from '../../constants';
import type { BackendApplianceDto } from '../types';

export async function updateApplianceApi(
  client: AxiosInstance,
  id: string,
  patch: Record<string, unknown>,
): Promise<BackendApplianceDto> {
  const { data } = await client.patch<{ appliance: BackendApplianceDto }>(
    APPLIANCES_ENDPOINTS.update(id),
    patch,
  );
  return data.appliance;
}
