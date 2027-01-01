import type { AxiosInstance } from 'axios';
import { APPLIANCES_ENDPOINTS } from '../../constants';
import type { BackendApplianceDto } from '../types';

export async function createApplianceApi(
  client: AxiosInstance,
  input: Record<string, unknown>,
): Promise<BackendApplianceDto> {
  const { data } = await client.post<{ appliance: BackendApplianceDto }>(
    APPLIANCES_ENDPOINTS.create,
    input,
  );
  return data.appliance;
}
