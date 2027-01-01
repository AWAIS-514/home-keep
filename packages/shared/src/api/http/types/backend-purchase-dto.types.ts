import type { BackendReturnWindowDto } from './backend-return-window-dto.types';

export interface BackendPurchaseDto {
  id: string;
  userId: string;
  catalogueModelId?: string | null;
  productName: string;
  brand: string | null;
  model: string | null;
  seller: string | null;
  purchaseDate: string;
  price: string | null;
  currency: string;
  orderReference: string | null;
  paymentNote: string | null;
  archivedAt: string | null;
  createdAt: string;
  updatedAt: string;
  appliances?: Array<{ id: string; name: string; status: string }>;
  returnWindows?: BackendReturnWindowDto[];
}
