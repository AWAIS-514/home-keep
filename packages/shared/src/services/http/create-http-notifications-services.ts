import { deleteReminderApi, markReminderReadApi } from '../../api/http';
import { notificationsKeys, remindersKeys } from '../../query';
import { useHomeKeepDataStore } from '../../state';
import type { HomeKeepServices } from '../services.types';
import type { HttpDomainServicesOptions } from './http-domain-services-options.types';

export function createHttpNotificationsServices({
  client,
  queryClient,
}: HttpDomainServicesOptions): HomeKeepServices['notifications'] {
  const invalidateNotifications = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: notificationsKeys.all }),
      queryClient.invalidateQueries({ queryKey: remindersKeys.all }),
    ]);
  };

  return {
    markRead: async (id) => {
      await markReminderReadApi(client, id);
      const current = useHomeKeepDataStore.getState().notifications;
      useHomeKeepDataStore.getState().updateWorkspace({
        notifications: current.map((n) => (n.id === id ? { ...n, read: true } : n)),
      });
      await invalidateNotifications();
    },

    markAllRead: async () => {
      const current = useHomeKeepDataStore.getState().notifications;
      const unread = current.filter((n) => !n.read);
      if (unread.length === 0) return;

      await Promise.all(unread.map((n) => markReminderReadApi(client, n.id)));
      useHomeKeepDataStore.getState().updateWorkspace({
        notifications: current.map((n) => ({ ...n, read: true })),
      });
      await invalidateNotifications();
    },

    remove: async (id) => {
      await deleteReminderApi(client, id);
      const state = useHomeKeepDataStore.getState();
      useHomeKeepDataStore.getState().updateWorkspace({
        notifications: state.notifications.filter((n) => n.id !== id),
        reminders: state.reminders.filter((r) => r.id !== id),
      });
      await invalidateNotifications();
    },
  };
}
