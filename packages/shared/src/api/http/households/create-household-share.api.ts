import type { AxiosInstance } from 'axios';
import { HOUSEHOLDS_ENDPOINTS } from '../../constants';
import type { BackendHouseholdShareDto } from '../types';

export async function createHouseholdShareApi(
  client: AxiosInstance,
  id: string,
  payload: {
    resourceType: BackendHouseholdShareDto['resourceType'];
    resourceId: string;
    permission?: 'view' | 'edit';
  },
): Promise<BackendHouseholdShareDto> {
  const { data } = await client.post<BackendHouseholdShareDto>(
    HOUSEHOLDS_ENDPOINTS.createShare(id),
    payload,
  );
  return data;
}
