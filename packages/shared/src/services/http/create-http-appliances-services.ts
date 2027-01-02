import {
  createApplianceApi,
  createReturnWindowApi,
  createWarrantyApi,
  deleteApplianceImageApi,
  deleteReturnWindowApi,
  deleteWarrantyApi,
  downloadApplianceImageApi,
  getApplianceApi,
  mapBackendAppliance,
  mapBackendReturnWindow,
  mapBackendWarranty,
  updateApplianceApi,
  updateReturnWindowApi,
  updateWarrantyApi,
  uploadApplianceImageApi,
} from '../../api/http';
import { appliancesKeys, returnWindowsKeys, warrantiesKeys } from '../../query';
import { useAuthStore, useHomeKeepDataStore } from '../../state';
import { ServiceError } from '../service-error';
import type { HomeKeepServices } from '../services.types';
import type { HttpDomainServicesOptions } from './http-domain-services-options.types';

export function createHttpAppliancesServices({
  client,
  queryClient,
}: HttpDomainServicesOptions): HomeKeepServices['appliances'] {
  const invalidateAppliances = async (id?: string) => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: appliancesKeys.all }),
      ...(id ? [queryClient.invalidateQueries({ queryKey: appliancesKeys.detail(id) })] : []),
    ]);
  };

  return {
    create: async (input) => {
      const userId = useAuthStore.getState().user?.id;
      const dto = await createApplianceApi(client, {
        name: input.name,
        category: input.category,
        brand: input.brand,
        model: input.model,
        serialNumber: input.serialNumber || undefined,
        roomLocation: input.roomLocation,
        status: input.status,
        purchaseDate: input.purchaseDate || undefined,
        installationDate: input.installationDate || undefined,
        notes: input.notes || undefined,
      });

      const mapped = mapBackendAppliance(dto, userId);
      const current = useHomeKeepDataStore.getState().appliances;
      useHomeKeepDataStore.getState().updateWorkspace({
        appliances: [mapped, ...current],
      });
      await invalidateAppliances(mapped.id);
      return mapped;
    },

    update: async (id, patch) => {
      const userId = useAuthStore.getState().user?.id;
      const dto = await updateApplianceApi(client, id, {
        ...(patch.name !== undefined ? { name: patch.name } : {}),
        ...(patch.category !== undefined ? { category: patch.category } : {}),
        ...(patch.brand !== undefined ? { brand: patch.brand } : {}),
        ...(patch.model !== undefined ? { model: patch.model } : {}),
        ...(patch.serialNumber !== undefined ? { serialNumber: patch.serialNumber || null } : {}),
        ...(patch.roomLocation !== undefined ? { roomLocation: patch.roomLocation } : {}),
        ...(patch.status !== undefined ? { status: patch.status } : {}),
        ...(patch.purchaseDate !== undefined ? { purchaseDate: patch.purchaseDate || null } : {}),
        ...(patch.installationDate !== undefined
          ? { installationDate: patch.installationDate || null }
          : {}),
        ...(patch.notes !== undefined ? { notes: patch.notes || null } : {}),
      });

      const mapped = mapBackendAppliance(dto, userId);
      const current = useHomeKeepDataStore.getState().appliances;
      useHomeKeepDataStore.getState().updateWorkspace({
        appliances: current.map((a) => (a.id === id ? { ...a, ...mapped } : a)),
      });
      await invalidateAppliances(id);
    },

    setStatus: async (id, status) => {
      const dto = await updateApplianceApi(client, id, { status });
      const current = useHomeKeepDataStore.getState().appliances;
      useHomeKeepDataStore.getState().updateWorkspace({
        appliances: current.map((a) => (a.id === id ? { ...a, status: dto.status } : a)),
      });
      await invalidateAppliances(id);
    },

    saveWarranty: async (id, input) => {
      const existing = useHomeKeepDataStore
        .getState()
        .appliances.find((a) => a.id === id)?.warranty;

      const payload = {
        applianceId: id,
        type: input.isExtended ? 'extended' : 'standard',
        provider: input.provider,
        startDate: input.startDate,
        endDate: input.endDate,
        ...(input.termsNote !== undefined ? { terms: input.termsNote || null } : {}),
        ...(input.claimStatus ? { claimStatus: input.claimStatus } : {}),
        ...(input.claimReference !== undefined ? { claimReference: input.claimReference || null } : {}),
      };

      const dto = existing
        ? await updateWarrantyApi(client, existing.id, payload)
        : await createWarrantyApi(client, payload);
      const warranty = mapBackendWarranty(dto);

      const current = useHomeKeepDataStore.getState().appliances;
      useHomeKeepDataStore.getState().updateWorkspace({
        appliances: current.map((a) => (a.id === id ? { ...a, warranty } : a)),
      });
      await Promise.all([
        invalidateAppliances(id),
        queryClient.invalidateQueries({ queryKey: warrantiesKeys.all }),
      ]);
    },

    removeWarranty: async (id) => {
      const existing = useHomeKeepDataStore
        .getState()
        .appliances.find((a) => a.id === id)?.warranty;
      if (!existing) return;

      await deleteWarrantyApi(client, existing.id);
      const current = useHomeKeepDataStore.getState().appliances;
      useHomeKeepDataStore.getState().updateWorkspace({
        appliances: current.map((a) => (a.id === id ? { ...a, warranty: undefined } : a)),
      });
      await Promise.all([
        invalidateAppliances(id),
        queryClient.invalidateQueries({ queryKey: warrantiesKeys.all }),
      ]);
    },

    saveReturnWindow: async (id, input) => {
      const store = useHomeKeepDataStore.getState();
      const appliance = store.appliances.find((a) => a.id === id);
      const detail = appliance ?? mapBackendAppliance(await getApplianceApi(client, id));
      const existingRw = detail.returnWindow;
      const purchaseId =
        existingRw?.purchaseId ??
        store.purchases.find((p) => p.linkedApplianceIds.includes(id))?.id;

      if (!purchaseId) {
        throw new ServiceError(
          'invalid_input',
          'Link a purchase to this appliance before setting a return window.',
        );
      }

      const dto = existingRw
        ? await updateReturnWindowApi(client, existingRw.id, {
            deadline: input.deadlineDate,
            sellerPolicyNote: input.sellerPolicyNote || null,
          })
        : await createReturnWindowApi(client, {
            purchaseId,
            deadline: input.deadlineDate,
            sellerPolicyNote: input.sellerPolicyNote || null,
          });
      const rw = mapBackendReturnWindow(dto);

      useHomeKeepDataStore.getState().updateWorkspace({
        appliances: store.appliances.map((a) => (a.id === id ? { ...a, returnWindow: rw } : a)),
        purchases: store.purchases.map((p) =>
          p.id === purchaseId
            ? { ...p, returnDeadline: rw.deadlineDate, returnPolicyNote: rw.sellerPolicyNote }
            : p,
        ),
      });
      await Promise.all([
        invalidateAppliances(id),
        queryClient.invalidateQueries({ queryKey: returnWindowsKeys.all }),
      ]);
    },

    removeReturnWindow: async (id) => {
      const store = useHomeKeepDataStore.getState();
      const existingRw = store.appliances.find((a) => a.id === id)?.returnWindow;
      if (!existingRw) return;

      await deleteReturnWindowApi(client, existingRw.id);
      useHomeKeepDataStore.getState().updateWorkspace({
        appliances: store.appliances.map((a) =>
          a.id === id ? { ...a, returnWindow: undefined } : a,
        ),
      });
      await Promise.all([
        invalidateAppliances(id),
        queryClient.invalidateQueries({ queryKey: returnWindowsKeys.all }),
      ]);
    },

    setImage: async (id, file) => {
      if (!file) {
        await deleteApplianceImageApi(client, id);
      } else {
        const lower = file.name.toLowerCase();
        const mimeType = lower.endsWith('.png') ? 'image/png' : 'image/jpeg';
        await uploadApplianceImageApi(client, id, file.name, file.content, mimeType);
      }
      const userId = useAuthStore.getState().user?.id;
      const dto = await getApplianceApi(client, id);
      const mapped = mapBackendAppliance(dto, userId);
      const current = useHomeKeepDataStore.getState().appliances;
      useHomeKeepDataStore.getState().updateWorkspace({
        appliances: current.map((a) => (a.id === id ? { ...a, ...mapped } : a)),
      });
      await invalidateAppliances(id);
    },

    openImage: async (id) => {
      return downloadApplianceImageApi(client, id);
    },
  };
}
