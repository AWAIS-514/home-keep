/** Value of the appliance choice that creates a profile instead of linking one. */
export const NEW_APPLIANCE = 'new';

export interface ItemDraft {
  id: string;
  name: string;
  brand: string;
  model: string;
  quantity: string;
  unitPrice: string;
  /** An appliance id, NEW_APPLIANCE, or empty when not linked. */
  link: string;
  category: string;
  room: string;
}

export interface PurchaseDraft {
  seller: string;
  purchaseDate: string;
  currency: string;
  orderReference: string;
  paymentNote: string;
  extraCharges: string;
  discount: string;
  returnDeadline: string;
  returnPolicyNote: string;
}

export type PurchaseFilter = 'active' | 'archived';

export type PurchaseTableSort = {
  key: string;
  direction: 'ascending' | 'descending';
};
