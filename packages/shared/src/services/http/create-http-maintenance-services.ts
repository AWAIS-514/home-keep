import {
  completeMaintenanceTaskApi,
  createMaintenanceTaskApi,
  deleteMaintenanceTaskApi,
  fetchAllPages,
  listMaintenanceTasksApi,
  mapBackendMaintenanceTask,
  rescheduleMaintenanceTaskApi,
  skipMaintenanceTaskApi,
  updateMaintenanceTaskApi,
} from '../../api/http';
import { maintenanceKeys } from '../../query';
import { useAuthStore, useHomeKeepDataStore } from '../../state';
import type { HomeKeepServices } from '../services.types';
import type { HttpDomainServicesOptions } from './http-domain-services-options.types';

export function createHttpMaintenanceServices({
  client,
  queryClient,
}: HttpDomainServicesOptions): HomeKeepServices['maintenance'] {
  const getApplianceNames = () =>
    new Map(useHomeKeepDataStore.getState().appliances.map((a) => [a.id, a.name]));

  const syncAllTasks = async (id?: string) => {
    const userId = useAuthStore.getState().user?.id;
    const names = getApplianceNames();
    const rawTasks = await fetchAllPages((page, limit) =>
      listMaintenanceTasksApi(client, { page, limit }),
    );
    const maintenance = rawTasks.map((dto) =>
      mapBackendMaintenanceTask(dto, {
        applianceName: names.get(dto.applianceId) ?? 'Appliance',
        createdBy: userId,
      }),
    );
    useHomeKeepDataStore.getState().updateWorkspace({ maintenance });
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: maintenanceKeys.all }),
      ...(id ? [queryClient.invalidateQueries({ queryKey: maintenanceKeys.detail(id) })] : []),
    ]);
  };

  return {
    create: async (input) => {
      const userId = useAuthStore.getState().user?.id;
      const names = getApplianceNames();
      const dto = await createMaintenanceTaskApi(client, {
        applianceId: input.applianceId,
        title: input.title,
        notes: input.description || null,
        scheduleType: input.repeatIntervalDays ? 'recurring' : 'one_time',
        intervalDays: input.repeatIntervalDays ?? null,
        dueAt: input.dueDate,
        estimatedCost: input.estimatedCost ?? 0,
        currency: input.currency || 'USD',
      });

      const mapped = mapBackendMaintenanceTask(dto, {
        applianceName: names.get(dto.applianceId) ?? 'Appliance',
        createdBy: userId,
      });
      const current = useHomeKeepDataStore.getState().maintenance;
      useHomeKeepDataStore.getState().updateWorkspace({
        maintenance: [mapped, ...current],
      });
      await queryClient.invalidateQueries({ queryKey: maintenanceKeys.all });
    },

    update: async (id, input) => {
      const userId = useAuthStore.getState().user?.id;
      const names = getApplianceNames();
      const dto = await updateMaintenanceTaskApi(client, id, {
        title: input.title,
        notes: input.description || null,
        intervalDays: input.repeatIntervalDays ?? null,
        dueAt: input.dueDate,
        estimatedCost: input.estimatedCost ?? 0,
        currency: input.currency || 'USD',
      });

      const mapped = mapBackendMaintenanceTask(dto, {
        applianceName: names.get(dto.applianceId) ?? 'Appliance',
        createdBy: userId,
      });
      const current = useHomeKeepDataStore.getState().maintenance;
      useHomeKeepDataStore.getState().updateWorkspace({
        maintenance: current.map((item) => (item.id === id ? { ...item, ...mapped } : item)),
      });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: maintenanceKeys.all }),
        queryClient.invalidateQueries({ queryKey: maintenanceKeys.detail(id) }),
      ]);
    },

    complete: async (id, input) => {
      await completeMaintenanceTaskApi(client, id, {
        completedAt: input.date,
        cost: input.cost ?? 0,
        note: input.notes || null,
      });
      await syncAllTasks(id);
    },

    skip: async (id, input) => {
      await skipMaintenanceTaskApi(client, id, {
        note: input.notes || null,
      });
      await syncAllTasks(id);
    },

    reschedule: async (id, dueDate) => {
      await rescheduleMaintenanceTaskApi(client, id, { dueAt: dueDate });
      await syncAllTasks(id);
    },

    reopen: async (id) => {
      const existing = useHomeKeepDataStore.getState().maintenance.find((t) => t.id === id);
      if (existing?.nextTaskId) {
        await deleteMaintenanceTaskApi(client, existing.nextTaskId).catch(() => undefined);
      }
      await updateMaintenanceTaskApi(client, id, { status: 'pending' });
      await syncAllTasks(id);
    },

    remove: async (id) => {
      await deleteMaintenanceTaskApi(client, id);
      const current = useHomeKeepDataStore.getState().maintenance;
      useHomeKeepDataStore.getState().updateWorkspace({
        maintenance: current.filter((item) => item.id !== id),
      });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: maintenanceKeys.all }),
        queryClient.invalidateQueries({ queryKey: maintenanceKeys.detail(id) }),
      ]);
    },
  };
}
