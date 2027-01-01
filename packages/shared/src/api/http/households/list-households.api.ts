import type { AxiosInstance } from 'axios';
import { HOUSEHOLDS_ENDPOINTS } from '../../constants';
import type { BackendHouseholdDto } from '../types';

export async function listHouseholdsApi(
  client: AxiosInstance,
): Promise<BackendHouseholdDto[]> {
  const { data } = await client.get<{ items: BackendHouseholdDto[] }>(
    HOUSEHOLDS_ENDPOINTS.list,
  );
  return data.items;
}
