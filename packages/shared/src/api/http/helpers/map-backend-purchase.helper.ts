import type { Purchase } from '../../schemas';
import type { BackendPurchaseDto } from '../types';
import { toIsoDateOnly } from './to-iso-date.helper';

export function mapBackendPurchase(
  dto: BackendPurchaseDto,
  householdIdFallback?: string,
): Purchase {
  const parsedPrice = dto.price !== null && dto.price !== undefined ? Number.parseFloat(dto.price) : 0;
  const primaryReturnWindow = dto.returnWindows?.[0];

  return {
    id: dto.id,
    householdId: householdIdFallback ?? dto.userId,
    productName: dto.productName,
    brand: dto.brand ?? '',
    model: dto.model ?? undefined,
    seller: dto.seller ?? '',
    purchaseDate: toIsoDateOnly(dto.purchaseDate) ?? dto.purchaseDate,
    price: Number.isFinite(parsedPrice) ? parsedPrice : 0,
    currency: dto.currency,
    orderReference: dto.orderReference ?? undefined,
    paymentNote: dto.paymentNote ?? undefined,
    returnDeadline: toIsoDateOnly(primaryReturnWindow?.deadline),
    returnPolicyNote: primaryReturnWindow?.sellerPolicyNote ?? undefined,
    linkedApplianceIds: dto.appliances?.map((a) => a.id) ?? [],
    archived: Boolean(dto.archivedAt),
  };
}
