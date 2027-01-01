import {
  createReminderApi,
  deleteReminderApi,
  fetchAllPages,
  listRemindersApi,
  mapBackendNotification,
  mapBackendReminder,
  sendTestReminderApi,
} from '../../api/http';
import type { BackendReminderDto } from '../../api/http';
import { notificationsKeys, remindersKeys } from '../../query';
import { useHomeKeepDataStore } from '../../state';
import type { HomeKeepServices } from '../services.types';
import type { HttpDomainServicesOptions } from './http-domain-services-options.types';

function toBackendReminderType(
  recordType: 'warranty' | 'return_window' | 'maintenance',
): BackendReminderDto['type'] {
  if (recordType === 'warranty') return 'warranty_expiry';
  if (recordType === 'return_window') return 'return_deadline';
  return 'maintenance';
}

function addDaysIso(isoDate: string, deltaDays: number): string {
  const parsed = new Date(`${isoDate.slice(0, 10)}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime())) {
    return new Date().toISOString().slice(0, 10);
  }
  parsed.setUTCDate(parsed.getUTCDate() + deltaDays);
  return parsed.toISOString().slice(0, 10);
}

export function createHttpRemindersServices({
  client,
  queryClient,
}: HttpDomainServicesOptions): HomeKeepServices['reminders'] {
  const invalidateReminders = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: remindersKeys.all }),
      queryClient.invalidateQueries({ queryKey: notificationsKeys.all }),
    ]);
  };

  return {
    create: async (input) => {
      const state = useHomeKeepDataStore.getState();
      const appliance = input.applianceId
        ? state.appliances.find((a) => a.id === input.applianceId)
        : undefined;
      const todayIso = new Date().toISOString().slice(0, 10);

      let targetDate = todayIso;
      let title = 'HomeKeep reminder';

      if (input.recordType === 'warranty') {
        targetDate = appliance?.warranty?.endDate ?? todayIso;
        title = appliance ? `${appliance.name} warranty expiry` : 'Warranty expiry reminder';
      } else if (input.recordType === 'return_window') {
        targetDate = appliance?.returnWindow?.deadlineDate ?? todayIso;
        title = appliance ? `${appliance.name} return deadline` : 'Return deadline reminder';
      } else {
        const nextTask = input.applianceId
          ? state.maintenance.find((t) => t.applianceId === input.applianceId)
          : undefined;
        targetDate = nextTask?.dueDate ?? todayIso;
        title = appliance ? `${appliance.name} maintenance` : 'Maintenance reminder';
      }

      const scheduledFor = addDaysIso(targetDate, -input.leadDays);

      const dto = await createReminderApi(client, {
        applianceId: input.applianceId ?? null,
        type: toBackendReminderType(input.recordType),
        title,
        channel: input.channel,
        scheduledFor,
      });

      const mapped = {
        ...mapBackendReminder(dto),
        leadDays: input.leadDays,
      };
      useHomeKeepDataStore.getState().updateWorkspace({
        reminders: [mapped, ...state.reminders],
      });
      await invalidateReminders();
      return mapped;
    },

    remove: async (id) => {
      await deleteReminderApi(client, id);
      const state = useHomeKeepDataStore.getState();
      useHomeKeepDataStore.getState().updateWorkspace({
        reminders: state.reminders.filter((r) => r.id !== id),
        notifications: state.notifications.filter((n) => n.id !== id),
      });
      await invalidateReminders();
    },

    sendTest: async () => {
      const todayIso = new Date().toISOString().slice(0, 10);
      const created = await createReminderApi(client, {
        type: 'custom',
        title: 'Test HomeKeep reminder',
        message: 'This is a test notification from HomeKeep.',
        channel: 'in_app',
        scheduledFor: todayIso,
      });
      const sent = await sendTestReminderApi(client, created.id);
      const state = useHomeKeepDataStore.getState();
      useHomeKeepDataStore.getState().updateWorkspace({
        reminders: [mapBackendReminder(sent), ...state.reminders],
        notifications: [mapBackendNotification(sent), ...state.notifications],
      });
      await invalidateReminders();
    },

    refresh: async () => {
      const rawReminders = await fetchAllPages((page, limit) =>
        listRemindersApi(client, { page, limit }),
      );
      const reminders = rawReminders.map(mapBackendReminder);
      const notifications = rawReminders
        .filter((r) => r.status === 'sent' && r.channel !== 'email')
        .map(mapBackendNotification);

      useHomeKeepDataStore.getState().updateWorkspace({
        reminders,
        notifications,
      });
      await invalidateReminders();
    },
  };
}
