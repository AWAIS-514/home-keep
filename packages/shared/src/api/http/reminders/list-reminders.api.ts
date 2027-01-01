import type { AxiosInstance } from 'axios';
import { REMINDERS_ENDPOINTS } from '../../constants';
import type { BackendReminderDto, PaginatedResponse } from '../types';

export async function listRemindersApi(
  client: AxiosInstance,
  params?: {
    page?: number;
    limit?: number;
    status?: BackendReminderDto['status'];
    type?: BackendReminderDto['type'];
    channel?: BackendReminderDto['channel'];
    unreadOnly?: boolean;
    upcomingOnly?: boolean;
  },
): Promise<PaginatedResponse<BackendReminderDto>> {
  const { data } = await client.get<PaginatedResponse<BackendReminderDto>>(
    REMINDERS_ENDPOINTS.list,
    { params },
  );
  return data;
}
