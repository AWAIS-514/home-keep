import type { AxiosInstance } from 'axios';
import { REMINDERS_ENDPOINTS } from '../../constants';
import type { BackendReminderDto } from '../types';

export interface CreateReminderApiInput {
  applianceId?: string | null;
  warrantyId?: string | null;
  returnWindowId?: string | null;
  type?: BackendReminderDto['type'];
  title: string;
  message?: string | null;
  channel?: BackendReminderDto['channel'];
  scheduledFor: string;
}

export async function createReminderApi(
  client: AxiosInstance,
  payload: CreateReminderApiInput,
): Promise<BackendReminderDto> {
  const { data } = await client.post<{ reminder: BackendReminderDto }>(
    REMINDERS_ENDPOINTS.create,
    payload,
  );
  return data.reminder;
}
