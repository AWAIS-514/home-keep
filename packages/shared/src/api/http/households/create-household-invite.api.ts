import type { AxiosInstance } from 'axios';
import { HOUSEHOLDS_ENDPOINTS } from '../../constants';
import type { BackendHouseholdMemberDto, BackendHouseholdPermissionsDto } from '../types';

export async function createHouseholdInviteApi(
  client: AxiosInstance,
  id: string,
  payload: {
    email: string;
    role: 'administrator' | 'member';
    permissions?: BackendHouseholdPermissionsDto;
  },
): Promise<BackendHouseholdMemberDto> {
  const { data } = await client.post<{ member: BackendHouseholdMemberDto }>(
    HOUSEHOLDS_ENDPOINTS.createInvite(id),
    payload,
  );
  return data.member;
}
