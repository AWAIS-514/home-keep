import type { AxiosInstance } from 'axios';
import { HOUSEHOLDS_ENDPOINTS } from '../../constants';
import type { BackendHouseholdShareDto } from '../types';

export async function listHouseholdSharesApi(
  client: AxiosInstance,
  id: string,
): Promise<BackendHouseholdShareDto[]> {
  const { data } = await client.get<{ items: BackendHouseholdShareDto[] }>(
    HOUSEHOLDS_ENDPOINTS.listShares(id),
  );
  return data.items;
}
