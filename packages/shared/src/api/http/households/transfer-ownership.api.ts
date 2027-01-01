import type { AxiosInstance } from 'axios';
import { HOUSEHOLDS_ENDPOINTS } from '../../constants';
import type { BackendHouseholdDto } from '../types';

export async function transferOwnershipApi(
  client: AxiosInstance,
  id: string,
  memberId: string,
): Promise<BackendHouseholdDto> {
  const { data } = await client.post<BackendHouseholdDto>(
    HOUSEHOLDS_ENDPOINTS.transferOwnership(id),
    { memberId },
  );
  return data;
}
