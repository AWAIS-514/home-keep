import type { AxiosInstance } from 'axios';
import { RETURN_WINDOWS_ENDPOINTS } from '../../constants';

export async function deleteReturnWindowApi(client: AxiosInstance, id: string): Promise<void> {
  await client.delete(RETURN_WINDOWS_ENDPOINTS.remove(id));
}
