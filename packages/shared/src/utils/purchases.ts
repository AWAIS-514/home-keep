import type { Appliance, Purchase, PurchaseItem } from '../api/schemas';

// Removes binary rounding noise such as 0.1 + 0.2 while keeping three-decimal currencies exact.
const tidy = (amount: number): number => Number(amount.toFixed(4));

/** Lines of a purchase. Records saved before line items existed count as one line per link. */
export function getPurchaseItems(purchase: Purchase): PurchaseItem[] {
  if (purchase.items?.length) return purchase.items;
  const line = {
    name: purchase.productName,
    brand: purchase.brand,
    model: purchase.model,
    quantity: 1,
  };
  const [firstLink, ...otherLinks] = purchase.linkedApplianceIds;
  return [
    { ...line, id: `${purchase.id}-1`, unitPrice: purchase.price, applianceId: firstLink },
    ...otherLinks.map((applianceId, index) => ({
      ...line,
      id: `${purchase.id}-${index + 2}`,
      unitPrice: 0,
      applianceId,
    })),
  ];
}

export function calculatePurchaseTotal(purchase: {
  items: readonly { quantity: number; unitPrice: number }[];
  extraCharges?: number;
  discount?: number;
}): number {
  const itemsTotal = purchase.items.reduce((sum, i) => sum + i.quantity * i.unitPrice, 0);
  return tidy(itemsTotal + (purchase.extraCharges ?? 0) - (purchase.discount ?? 0));
}

export function describePurchaseItems(items: readonly { name: string }[]): string {
  const [first, ...others] = items;
  if (!first) return 'Purchase';
  return others.length ? `${first.name} + ${others.length} more` : first.name;
}

/** The deadline saved on the purchase, or else the one recorded on an appliance bought in it. */
export function getPurchaseReturn(
  purchase: Purchase,
  appliances: readonly Appliance[],
): { deadlineDate: string; sellerPolicyNote?: string } | undefined {
  if (purchase.returnDeadline) {
    return {
      deadlineDate: purchase.returnDeadline,
      sellerPolicyNote: purchase.returnPolicyNote,
    };
  }
  return appliances.find((a) => a.returnWindow?.purchaseId === purchase.id)?.returnWindow;
}

/** What was paid for an appliance: its receipt lines, or the price typed on its profile. */
export function getApplianceCosts(
  appliance: Appliance,
  purchases: readonly Purchase[],
): { amount: number; currency: string; date?: string; seller?: string }[] {
  const lines = purchases
    .filter((p) => !p.archived)
    .flatMap((p) =>
      getPurchaseItems(p)
        .filter((item) => item.applianceId === appliance.id)
        .map((item) => ({
          amount: tidy(item.quantity * item.unitPrice),
          currency: p.currency,
          date: p.purchaseDate,
          seller: p.seller,
        })),
    );
  if (lines.length) return lines;
  return appliance.purchasePrice
    ? [
        {
          amount: appliance.purchasePrice,
          currency: appliance.currency,
          date: appliance.purchaseDate,
        },
      ]
    : [];
}

/** The part of an active purchase that is not already counted on one of these appliances. */
export function getUnlinkedAmount(purchase: Purchase, appliances: readonly Appliance[]): number {
  if (purchase.archived) return 0;
  const ids = new Set(appliances.map((a) => a.id));
  const linked = getPurchaseItems(purchase)
    .filter((item) => item.applianceId && ids.has(item.applianceId))
    .reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  return tidy(purchase.price - linked);
}
