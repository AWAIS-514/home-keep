import type { AxiosInstance } from 'axios';
import { HOUSEHOLDS_ENDPOINTS } from '../../constants';

export async function removeHouseholdMemberApi(
  client: AxiosInstance,
  id: string,
  memberId: string,
): Promise<void> {
  await client.delete(HOUSEHOLDS_ENDPOINTS.removeMember(id, memberId));
}
