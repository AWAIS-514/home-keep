import {
  createHouseholdShareApi,
  deleteHouseholdShareApi,
  listHouseholdSharesApi,
} from '../../api/http';
import type { BackendHouseholdShareDto } from '../../api/http';
import { householdsKeys } from '../../query';
import { useHomeKeepDataStore } from '../../state';
import type { HomeKeepServices, SharableKind } from '../services.types';
import type { HttpDomainServicesOptions } from './http-domain-services-options.types';

function toBackendResourceType(
  kind: SharableKind,
): BackendHouseholdShareDto['resourceType'] {
  if (kind === 'appliances') return 'appliance';
  if (kind === 'purchases') return 'purchase';
  return 'document';
}

export function createHttpSharingServices({
  client,
  queryClient,
}: HttpDomainServicesOptions): HomeKeepServices['sharing'] {
  return {
    setPrivate: async (kind, id, isPrivate) => {
      const state = useHomeKeepDataStore.getState();
      const householdId = state.householdId;
      const resourceType = toBackendResourceType(kind);

      if (householdId) {
        if (isPrivate) {
          const shares = await listHouseholdSharesApi(client, householdId);
          const matching = shares.filter(
            (s) => s.resourceType === resourceType && s.resourceId === id,
          );
          await Promise.all(
            matching.map((s) => deleteHouseholdShareApi(client, householdId, s.id)),
          );
        } else {
          await createHouseholdShareApi(client, householdId, {
            resourceType,
            resourceId: id,
            permission: 'view',
          });
        }
        await queryClient.invalidateQueries({
          queryKey: householdsKeys.shares(householdId),
        });
      }

      if (kind === 'appliances') {
        useHomeKeepDataStore.getState().updateWorkspace({
          appliances: state.appliances.map((item) =>
            item.id === id ? { ...item, isPrivate } : item,
          ),
        });
      } else if (kind === 'purchases') {
        useHomeKeepDataStore.getState().updateWorkspace({
          purchases: state.purchases.map((item) =>
            item.id === id ? { ...item, isPrivate } : item,
          ),
        });
      } else {
        useHomeKeepDataStore.getState().updateWorkspace({
          documents: state.documents.map((item) =>
            item.id === id ? { ...item, isPrivate } : item,
          ),
        });
      }
    },
  };
}
