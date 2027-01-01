import type { AxiosInstance } from 'axios';
import { ISSUES_ENDPOINTS } from '../../constants';

export async function deleteIssueApi(client: AxiosInstance, id: string): Promise<void> {
  await client.delete(ISSUES_ENDPOINTS.remove(id));
}
