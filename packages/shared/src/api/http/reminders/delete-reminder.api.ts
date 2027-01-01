import type { AxiosInstance } from 'axios';
import { REMINDERS_ENDPOINTS } from '../../constants';

export async function deleteReminderApi(client: AxiosInstance, id: string): Promise<void> {
  await client.delete(REMINDERS_ENDPOINTS.remove(id));
}
