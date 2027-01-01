import type { QueryClient } from '@tanstack/react-query';
import type { AxiosInstance } from 'axios';
import {
  fetchAllPages,
  listAppliancesApi,
  listDocumentsApi,
  listIssuesApi,
  listMaintenanceTasksApi,
  listPurchasesApi,
  listRemindersApi,
  listRepairsApi,
  listReturnWindowsApi,
  listWarrantiesApi,
  mapBackendAppliance,
  mapBackendDocument,
  mapBackendIssue,
  mapBackendMaintenanceTask,
  mapBackendNotification,
  mapBackendPurchase,
  mapBackendReminder,
  mapBackendRepair,
  mapBackendReturnWindow,
  mapBackendWarranty,
} from '../../api/http';
import { workspaceKeys } from '../../query';
import { useHomeKeepDataStore } from '../../state';

export async function hydrateHttpWorkspace({
  client,
  queryClient,
  userId,
}: {
  client: AxiosInstance;
  queryClient: QueryClient;
  userId: string;
}): Promise<void> {
  const [
    rawAppliances,
    rawPurchases,
    rawWarranties,
    rawReturnWindows,
    rawDocuments,
    rawReminders,
    rawIssues,
    rawRepairs,
    rawMaintenance,
  ] = await queryClient.fetchQuery({
    queryKey: workspaceKeys.hydrated(),
    queryFn: () =>
      Promise.all([
        fetchAllPages((page, limit) => listAppliancesApi(client, { page, limit })),
        fetchAllPages((page, limit) => listPurchasesApi(client, { page, limit })),
        fetchAllPages((page, limit) => listWarrantiesApi(client, { page, limit })),
        fetchAllPages((page, limit) => listReturnWindowsApi(client, { page, limit })),
        fetchAllPages((page, limit) => listDocumentsApi(client, { page, limit })),
        fetchAllPages((page, limit) => listRemindersApi(client, { page, limit })),
        fetchAllPages((page, limit) => listIssuesApi(client, { page, limit })),
        fetchAllPages((page, limit) => listRepairsApi(client, { page, limit })),
        fetchAllPages((page, limit) => listMaintenanceTasksApi(client, { page, limit })),
      ]),
  });

  const warrantyByAppliance = new Map(
    rawWarranties.map((w) => [w.applianceId, mapBackendWarranty(w)]),
  );
  const returnWindowByPurchase = new Map(
    rawReturnWindows.map((rw) => [rw.purchaseId, mapBackendReturnWindow(rw)]),
  );

  const appliances = rawAppliances.map((dto) => {
    const mapped = mapBackendAppliance(dto, userId);
    const warranty = mapped.warranty ?? warrantyByAppliance.get(dto.id);
    const returnWindow =
      mapped.returnWindow ?? (dto.purchaseId ? returnWindowByPurchase.get(dto.purchaseId) : undefined);
    return {
      ...mapped,
      ...(warranty ? { warranty } : {}),
      ...(returnWindow ? { returnWindow } : {}),
    };
  });

  const purchases = rawPurchases.map((dto) => {
    const mapped = mapBackendPurchase(dto, userId);
    const rw = returnWindowByPurchase.get(dto.id);
    return {
      ...mapped,
      ...(rw
        ? {
            returnDeadline: rw.deadlineDate,
            returnPolicyNote: rw.sellerPolicyNote,
          }
        : {}),
    };
  });

  const applianceNameById = new Map(appliances.map((a) => [a.id, a.name]));
  const documents = rawDocuments.map(mapBackendDocument);
  const reminders = rawReminders.map(mapBackendReminder);
  const notifications = rawReminders
    .filter((r) => r.status === 'sent' && r.channel !== 'email')
    .map(mapBackendNotification);
  const issues = rawIssues.map((dto) => mapBackendIssue(dto, userId));
  const repairs = rawRepairs.map((dto) => mapBackendRepair(dto, userId));
  const maintenance = rawMaintenance.map((dto) =>
    mapBackendMaintenanceTask(dto, {
      applianceName: applianceNameById.get(dto.applianceId) ?? 'Appliance',
      createdBy: userId,
    }),
  );

  useHomeKeepDataStore.getState().updateWorkspace({
    appliances,
    purchases,
    documents,
    reminders,
    notifications,
    issues,
    repairs,
    maintenance,
  });
}
