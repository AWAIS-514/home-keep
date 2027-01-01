import type { AxiosInstance } from 'axios';
import { HOUSEHOLDS_ENDPOINTS } from '../../constants';

export async function deleteHouseholdApi(client: AxiosInstance, id: string): Promise<void> {
  await client.delete(HOUSEHOLDS_ENDPOINTS.remove(id));
}
