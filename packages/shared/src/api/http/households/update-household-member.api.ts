import type { AxiosInstance } from 'axios';
import { HOUSEHOLDS_ENDPOINTS } from '../../constants';
import type { BackendHouseholdMemberDto, BackendHouseholdPermissionsDto } from '../types';

export async function updateHouseholdMemberApi(
  client: AxiosInstance,
  id: string,
  memberId: string,
  payload: {
    role?: 'administrator' | 'member';
    permissions?: BackendHouseholdPermissionsDto;
  },
): Promise<BackendHouseholdMemberDto> {
  const { data } = await client.patch<BackendHouseholdMemberDto>(
    HOUSEHOLDS_ENDPOINTS.updateMember(id, memberId),
    payload,
  );
  return data;
}
