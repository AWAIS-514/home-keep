import type { AxiosInstance } from 'axios';
import { HOUSEHOLDS_ENDPOINTS } from '../../constants';
import type { BackendHouseholdDto } from '../types';

export async function updateHouseholdApi(
  client: AxiosInstance,
  id: string,
  name: string,
): Promise<BackendHouseholdDto> {
  const { data } = await client.patch<BackendHouseholdDto>(HOUSEHOLDS_ENDPOINTS.update(id), {
    name,
  });
  return data;
}
