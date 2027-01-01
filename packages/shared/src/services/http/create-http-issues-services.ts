import {
  createIssueApi,
  deleteIssueApi,
  mapBackendIssue,
  updateIssueApi,
} from '../../api/http';
import { issuesKeys } from '../../query';
import { useAuthStore, useHomeKeepDataStore } from '../../state';
import type { HomeKeepServices } from '../services.types';
import type { HttpDomainServicesOptions } from './http-domain-services-options.types';

export function createHttpIssuesServices({
  client,
  queryClient,
}: HttpDomainServicesOptions): HomeKeepServices['issues'] {
  const invalidateIssues = async (id?: string) => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: issuesKeys.all }),
      ...(id ? [queryClient.invalidateQueries({ queryKey: issuesKeys.detail(id) })] : []),
    ]);
  };

  return {
    create: async (input) => {
      const userId = useAuthStore.getState().user?.id;
      const dto = await createIssueApi(client, {
        applianceId: input.applianceId || null,
        ...(!input.applianceId ? { productName: 'Unlinked appliance' } : {}),
        title: input.symptoms.slice(0, 200),
        errorCode: input.errorCode || null,
        symptoms: input.symptoms,
        troubleshootingAttempted: input.troubleshootingAttempted || null,
        outcome: input.outcome || null,
        status: input.status,
        occurredAt: input.reportedDate,
      });

      const mapped = mapBackendIssue(dto, userId);
      const current = useHomeKeepDataStore.getState().issues;
      useHomeKeepDataStore.getState().updateWorkspace({
        issues: [mapped, ...current],
      });
      await invalidateIssues(mapped.id);
    },

    update: async (id, input) => {
      const userId = useAuthStore.getState().user?.id;
      const dto = await updateIssueApi(client, id, {
        ...(input.applianceId ? { applianceId: input.applianceId } : {}),
        title: input.symptoms.slice(0, 200),
        errorCode: input.errorCode || null,
        symptoms: input.symptoms,
        troubleshootingAttempted: input.troubleshootingAttempted || null,
        outcome: input.outcome || null,
        status: input.status,
        occurredAt: input.reportedDate,
      });

      const mapped = mapBackendIssue(dto, userId);
      const current = useHomeKeepDataStore.getState().issues;
      useHomeKeepDataStore.getState().updateWorkspace({
        issues: current.map((item) => (item.id === id ? { ...item, ...mapped } : item)),
      });
      await invalidateIssues(id);
    },

    toggleResolved: async (id) => {
      const userId = useAuthStore.getState().user?.id;
      const current = useHomeKeepDataStore.getState().issues;
      const existing = current.find((item) => item.id === id);
      const nextStatus = existing?.status === 'resolved' ? 'open' : 'resolved';

      const dto = await updateIssueApi(client, id, { status: nextStatus });
      const mapped = mapBackendIssue(dto, userId);
      useHomeKeepDataStore.getState().updateWorkspace({
        issues: current.map((item) => (item.id === id ? { ...item, ...mapped } : item)),
      });
      await invalidateIssues(id);
    },

    remove: async (id) => {
      await deleteIssueApi(client, id);
      const current = useHomeKeepDataStore.getState().issues;
      useHomeKeepDataStore.getState().updateWorkspace({
        issues: current.filter((item) => item.id !== id),
      });
      await invalidateIssues(id);
    },
  };
}
