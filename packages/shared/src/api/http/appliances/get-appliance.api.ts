import type { AxiosInstance } from 'axios';
import { APPLIANCES_ENDPOINTS } from '../../constants';
import type { BackendApplianceDto } from '../types';

export async function getApplianceApi(
  client: AxiosInstance,
  id: string,
): Promise<BackendApplianceDto> {
  const { data } = await client.get<{ appliance: BackendApplianceDto }>(
    APPLIANCES_ENDPOINTS.detail(id),
  );
  return data.appliance;
}
