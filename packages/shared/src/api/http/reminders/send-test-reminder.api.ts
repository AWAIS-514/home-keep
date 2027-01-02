import type { AxiosInstance } from 'axios';
import { REMINDERS_ENDPOINTS } from '../../constants';
import type { BackendReminderDto } from '../types';

export async function sendTestReminderApi(
  client: AxiosInstance,
  id: string,
): Promise<BackendReminderDto> {
  const { data } = await client.post<{ reminder: BackendReminderDto }>(
    REMINDERS_ENDPOINTS.sendTest(id),
  );
  return data.reminder;
}
