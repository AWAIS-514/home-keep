import {
  createRepairApi,
  deleteRepairApi,
  mapBackendRepair,
  updateIssueApi,
  updateRepairApi,
} from '../../api/http';
import type { BackendRepairDto } from '../../api/http';
import type { RepairStatus } from '../../api/schemas';
import { issuesKeys, repairsKeys } from '../../query';
import { useAuthStore, useHomeKeepDataStore } from '../../state';
import type { HomeKeepServices } from '../services.types';
import type { HttpDomainServicesOptions } from './http-domain-services-options.types';

function toBackendRepairStatus(status: RepairStatus): BackendRepairDto['status'] {
  switch (status) {
    case 'reported':
      return 'planned';
    case 'investigating':
      return 'in_progress';
    case 'awaiting_technician':
      return 'awaiting_technician';
    case 'awaiting_parts':
      return 'awaiting_parts';
    case 'repaired':
      return 'completed';
    case 'closed':
      return 'cancelled';
  }
}

export function createHttpRepairsServices({
  client,
  queryClient,
}: HttpDomainServicesOptions): HomeKeepServices['repairs'] {
  const invalidateRepairs = async (id?: string) => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: repairsKeys.all }),
      queryClient.invalidateQueries({ queryKey: issuesKeys.all }),
      ...(id ? [queryClient.invalidateQueries({ queryKey: repairsKeys.detail(id) })] : []),
    ]);
  };

  const syncLinkedIssueIfRepaired = async (issueId?: string, status?: RepairStatus) => {
    if (status !== 'repaired' || !issueId) return;
    await updateIssueApi(client, issueId, { status: 'resolved' }).catch(() => undefined);
    const currentIssues = useHomeKeepDataStore.getState().issues;
    useHomeKeepDataStore.getState().updateWorkspace({
      issues: currentIssues.map((issue) =>
        issue.id === issueId
          ? {
              ...issue,
              status: 'resolved',
              resolvedDate: issue.resolvedDate ?? new Date().toISOString().slice(0, 10),
            }
          : issue,
      ),
    });
  };

  return {
    create: async (input) => {
      const userId = useAuthStore.getState().user?.id;
      const totalCost =
        (input.labourCost ?? 0) + (input.partsCost ?? 0) + (input.otherCost ?? 0);

      const dto = await createRepairApi(client, {
        applianceId: input.applianceId,
        issueId: input.issueId || null,
        technicianName: input.technicianName || null,
        technicianPhone: input.technicianContact || null,
        outcome: input.problem || null,
        diagnosis: input.diagnosis || null,
        labourCost: input.labourCost ?? 0,
        partsCost: input.partsCost ?? 0,
        totalCost,
        currency: input.currency || 'USD',
        repairDate: input.visitDate,
        status: toBackendRepairStatus(input.status),
        replacedParts: (input.replacedComponents ?? []).map((name) => ({ name, quantity: 1 })),
        notes: input.notes || null,
      });

      const mapped = mapBackendRepair(dto, userId);
      const current = useHomeKeepDataStore.getState().repairs;
      useHomeKeepDataStore.getState().updateWorkspace({
        repairs: [mapped, ...current],
      });
      await syncLinkedIssueIfRepaired(input.issueId, input.status);
      await invalidateRepairs(mapped.id);
      return mapped;
    },

    update: async (id, input) => {
      const userId = useAuthStore.getState().user?.id;
      const totalCost =
        (input.labourCost ?? 0) + (input.partsCost ?? 0) + (input.otherCost ?? 0);

      const dto = await updateRepairApi(client, id, {
        issueId: input.issueId || null,
        technicianName: input.technicianName || null,
        technicianPhone: input.technicianContact || null,
        outcome: input.problem || null,
        diagnosis: input.diagnosis || null,
        labourCost: input.labourCost ?? 0,
        partsCost: input.partsCost ?? 0,
        totalCost,
        currency: input.currency || 'USD',
        repairDate: input.visitDate,
        status: toBackendRepairStatus(input.status),
        replacedParts: (input.replacedComponents ?? []).map((name) => ({ name, quantity: 1 })),
        notes: input.notes || null,
      });

      const mapped = mapBackendRepair(dto, userId);
      const current = useHomeKeepDataStore.getState().repairs;
      useHomeKeepDataStore.getState().updateWorkspace({
        repairs: current.map((item) => (item.id === id ? { ...item, ...mapped } : item)),
      });
      await syncLinkedIssueIfRepaired(input.issueId, input.status);
      await invalidateRepairs(id);
    },

    remove: async (id) => {
      await deleteRepairApi(client, id);
      const current = useHomeKeepDataStore.getState().repairs;
      useHomeKeepDataStore.getState().updateWorkspace({
        repairs: current.filter((item) => item.id !== id),
      });
      await invalidateRepairs(id);
    },
  };
}
