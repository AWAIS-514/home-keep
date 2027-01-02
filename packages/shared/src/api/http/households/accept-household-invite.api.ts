import type { AxiosInstance } from 'axios';
import { HOUSEHOLDS_ENDPOINTS } from '../../constants';
import type { BackendHouseholdDto } from '../types';

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function acceptHouseholdInviteApi(
  client: AxiosInstance,
  codeOrMemberId: string,
): Promise<BackendHouseholdDto> {
  if (UUID_PATTERN.test(codeOrMemberId)) {
    const { data } = await client.post<{ household: BackendHouseholdDto }>(
      HOUSEHOLDS_ENDPOINTS.acceptInviteById(codeOrMemberId),
    );
    return data.household;
  }
  const { data } = await client.post<{ household: BackendHouseholdDto }>(
    HOUSEHOLDS_ENDPOINTS.acceptInvite,
    { token: codeOrMemberId },
  );
  return data.household;
}
