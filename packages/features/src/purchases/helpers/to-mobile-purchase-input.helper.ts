import type { PurchaseInput } from '@homekeep/shared';

export function toMobilePurchaseInput({
  productName,
  brand,
  model,
  seller,
  purchaseDate,
  price,
  currency,
  orderReference,
  paymentNote,
  linkedApplianceIds,
}: {
  productName: string;
  brand: string;
  model: string;
  seller: string;
  purchaseDate: string;
  price: number;
  currency: string;
  orderReference?: string;
  paymentNote?: string;
  linkedApplianceIds: readonly string[];
}): PurchaseInput {
  const name = productName.trim();
  const itemBrand = brand.trim() || 'Generic';
  const itemModel = model.trim() || undefined;
  const links = [...linkedApplianceIds];

  const items =
    links.length === 0
      ? [
          {
            name,
            brand: itemBrand,
            model: itemModel,
            quantity: 1,
            unitPrice: price,
          },
        ]
      : links.map((applianceId, index) => ({
          name,
          brand: itemBrand,
          model: itemModel,
          quantity: 1,
          unitPrice: index === 0 ? price : 0,
          applianceId,
        }));

  return {
    seller: seller.trim(),
    purchaseDate,
    currency: currency.trim() || 'USD',
    orderReference: orderReference?.trim() || undefined,
    paymentNote: paymentNote?.trim() || undefined,
    items,
  };
}
