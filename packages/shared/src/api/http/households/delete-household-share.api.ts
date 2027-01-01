import type { AxiosInstance } from 'axios';
import { HOUSEHOLDS_ENDPOINTS } from '../../constants';

export async function deleteHouseholdShareApi(
  client: AxiosInstance,
  id: string,
  shareId: string,
): Promise<void> {
  await client.delete(HOUSEHOLDS_ENDPOINTS.removeShare(id, shareId));
}
