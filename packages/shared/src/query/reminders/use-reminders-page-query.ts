import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { AxiosInstance } from 'axios';
import type { BackendReminderDto } from '../../api/http';
import { listRemindersApi, mapBackendReminder } from '../../api/http';
import { remindersKeys } from '../query-keys';

export function useRemindersPageQuery(
  client: AxiosInstance,
  params: {
    page?: number;
    limit?: number;
    status?: BackendReminderDto['status'];
    type?: BackendReminderDto['type'];
    channel?: BackendReminderDto['channel'];
    unreadOnly?: boolean;
    upcomingOnly?: boolean;
  },
) {
  return useQuery({
    queryKey: remindersKeys.list(params),
    queryFn: async () => {
      const res = await listRemindersApi(client, params);
      return {
        items: res.items.map((item) => mapBackendReminder(item)),
        pagination: res.pagination,
      };
    },
    placeholderData: keepPreviousData,
  });
}
