import type { AxiosInstance } from 'axios';
import { HOUSEHOLDS_ENDPOINTS } from '../../constants';
import type { BackendHouseholdDto } from '../types';

export async function createHouseholdApi(
  client: AxiosInstance,
  name: string,
): Promise<BackendHouseholdDto> {
  const { data } = await client.post<BackendHouseholdDto>(HOUSEHOLDS_ENDPOINTS.create, {
    name,
  });
  return data;
}
