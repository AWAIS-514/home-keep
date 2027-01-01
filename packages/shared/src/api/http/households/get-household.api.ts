import type { AxiosInstance } from 'axios';
import { HOUSEHOLDS_ENDPOINTS } from '../../constants';
import type { BackendHouseholdDto } from '../types';

export async function getHouseholdApi(
  client: AxiosInstance,
  id: string,
): Promise<BackendHouseholdDto> {
  const { data } = await client.get<BackendHouseholdDto>(HOUSEHOLDS_ENDPOINTS.detail(id));
  return data;
}
