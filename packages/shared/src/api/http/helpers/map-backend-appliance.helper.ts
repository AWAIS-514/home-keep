import type { Appliance } from '../../schemas';
import type { BackendApplianceDto } from '../types';
import { mapBackendReturnWindow } from './map-backend-return-window.helper';
import { mapBackendWarranty } from './map-backend-warranty.helper';
import { toIsoDateOnly } from './to-iso-date.helper';

export function mapBackendAppliance(
  dto: BackendApplianceDto,
  householdIdFallback?: string,
): Appliance {
  const primaryWarranty = dto.warranties?.[0];
  const primaryReturnWindow = dto.purchase?.returnWindows?.[0];
  const purchasePrice =
    dto.purchase?.price !== null && dto.purchase?.price !== undefined
      ? Number.parseFloat(dto.purchase.price)
      : undefined;

  return {
    id: dto.id,
    householdId: householdIdFallback ?? dto.userId,
    name: dto.name,
    category: dto.category ?? 'General',
    brand: dto.brand ?? '',
    model: dto.model ?? '',
    serialNumber: dto.serialNumber ?? undefined,
    roomLocation: dto.roomLocation ?? 'Home',
    status: dto.status,
    purchaseDate: toIsoDateOnly(dto.purchaseDate ?? dto.purchase?.purchaseDate),
    installationDate: toIsoDateOnly(dto.installationDate),
    purchasePrice: Number.isFinite(purchasePrice) ? purchasePrice : undefined,
    currency: dto.purchase?.currency ?? 'USD',
    imageUrl: dto.imageUrl ?? undefined,
    imageFileId: dto.imageUrl ? dto.id : undefined,
    notes: dto.notes ?? undefined,
    warranty: primaryWarranty ? mapBackendWarranty(primaryWarranty) : undefined,
    returnWindow: primaryReturnWindow ? mapBackendReturnWindow(primaryReturnWindow) : undefined,
  };
}
