import {
  archivePurchaseApi,
  createApplianceApi,
  createPurchaseApi,
  createReturnWindowApi,
  mapBackendAppliance,
  mapBackendPurchase,
  mapBackendReturnWindow,
  updatePurchaseApi,
} from '../../api/http';
import { appliancesKeys, purchasesKeys, returnWindowsKeys } from '../../query';
import { useAuthStore, useHomeKeepDataStore } from '../../state';
import { calculatePurchaseTotal } from '../../utils/purchases';
import { ServiceError } from '../service-error';
import type { HomeKeepServices } from '../services.types';
import type { HttpDomainServicesOptions } from './http-domain-services-options.types';

export function createHttpPurchasesServices({
  client,
  queryClient,
}: HttpDomainServicesOptions): HomeKeepServices['purchases'] {
  const invalidatePurchases = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: purchasesKeys.all }),
      queryClient.invalidateQueries({ queryKey: appliancesKeys.all }),
    ]);
  };

  return {
    create: async (input) => {
      const userId = useAuthStore.getState().user?.id;
      const linkedIds: string[] = [];
      const createdAppliances = [];

      for (const item of input.items) {
        if (item.applianceId) {
          linkedIds.push(item.applianceId);
        } else if (item.newAppliance) {
          const appDto = await createApplianceApi(client, {
            name: item.name,
            brand: item.brand,
            model: item.model || undefined,
            category: item.newAppliance.category,
            roomLocation: item.newAppliance.roomLocation,
            purchaseDate: input.purchaseDate,
            status: 'active',
          });
          linkedIds.push(appDto.id);
          createdAppliances.push(mapBackendAppliance(appDto, userId));
        }
      }

      const primaryItem = input.items[0];
      if (!primaryItem) {
        throw new ServiceError('invalid_input', 'At least one purchase item is required.');
      }
      const total = calculatePurchaseTotal(input);
      const productName =
        input.items.length > 1
          ? `${primaryItem.name} (+${input.items.length - 1} more)`
          : primaryItem.name;

      const dto = await createPurchaseApi(client, {
        productName,
        brand: primaryItem.brand || null,
        model: primaryItem.model || null,
        seller: input.seller || null,
        purchaseDate: input.purchaseDate,
        price: total.toFixed(2),
        currency: input.currency,
        orderReference: input.orderReference || null,
        paymentNote: input.paymentNote || null,
        ...(linkedIds.length > 0 ? { applianceIds: linkedIds } : {}),
      });

      let mapped = {
        ...mapBackendPurchase(dto, userId),
        extraCharges: input.extraCharges,
        discount: input.discount,
      };

      if (input.returnDeadline) {
        const rwDto = await createReturnWindowApi(client, {
          purchaseId: dto.id,
          deadline: input.returnDeadline,
          sellerPolicyNote: input.returnPolicyNote || null,
        });
        const rw = mapBackendReturnWindow(rwDto);
        mapped = {
          ...mapped,
          returnDeadline: rw.deadlineDate,
          returnPolicyNote: rw.sellerPolicyNote,
        };
        await queryClient.invalidateQueries({ queryKey: returnWindowsKeys.all });
      }

      const store = useHomeKeepDataStore.getState();
      useHomeKeepDataStore.getState().updateWorkspace({
        purchases: [mapped, ...store.purchases],
        ...(createdAppliances.length > 0
          ? { appliances: [...createdAppliances, ...store.appliances] }
          : {}),
      });
      await invalidatePurchases();
      return mapped;
    },

    update: async (id, input) => {
      const userId = useAuthStore.getState().user?.id;
      const primaryItem = input.items[0];
      if (!primaryItem) {
        throw new ServiceError('invalid_input', 'At least one purchase item is required.');
      }
      const total = calculatePurchaseTotal(input);
      const productName =
        input.items.length > 1
          ? `${primaryItem.name} (+${input.items.length - 1} more)`
          : primaryItem.name;

      const dto = await updatePurchaseApi(client, id, {
        productName,
        brand: primaryItem.brand || null,
        model: primaryItem.model || null,
        seller: input.seller || null,
        purchaseDate: input.purchaseDate,
        price: total.toFixed(2),
        currency: input.currency,
        orderReference: input.orderReference || null,
        paymentNote: input.paymentNote || null,
      });

      const mapped = mapBackendPurchase(dto, userId);
      const current = useHomeKeepDataStore.getState().purchases;
      useHomeKeepDataStore.getState().updateWorkspace({
        purchases: current.map((p) => (p.id === id ? { ...p, ...mapped } : p)),
      });
      await invalidatePurchases();
    },

    archive: async (id) => {
      const dto = await archivePurchaseApi(client, id, true);
      const current = useHomeKeepDataStore.getState().purchases;
      useHomeKeepDataStore.getState().updateWorkspace({
        purchases: current.map((p) => (p.id === id ? { ...p, archived: Boolean(dto.archivedAt) } : p)),
      });
      await invalidatePurchases();
    },

    restore: async (id) => {
      const dto = await archivePurchaseApi(client, id, false);
      const current = useHomeKeepDataStore.getState().purchases;
      useHomeKeepDataStore.getState().updateWorkspace({
        purchases: current.map((p) => (p.id === id ? { ...p, archived: Boolean(dto.archivedAt) } : p)),
      });
      await invalidatePurchases();
    },
  };
}
