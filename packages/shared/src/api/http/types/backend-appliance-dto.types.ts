import type { ApplianceStatus } from '../../schemas';
import type { BackendReturnWindowDto } from './backend-return-window-dto.types';
import type { BackendWarrantyDto } from './backend-warranty-dto.types';

export interface BackendApplianceDto {
  id: string;
  userId: string;
  purchaseId: string | null;
  catalogueModelId?: string | null;
  name: string;
  category: string | null;
  brand: string | null;
  model: string | null;
  serialNumber: string | null;
  imageUrl: string | null;
  purchaseDate: string | null;
  installationDate: string | null;
  roomLocation: string | null;
  notes: string | null;
  status: ApplianceStatus;
  createdAt: string;
  updatedAt: string;
  purchase?: {
    id: string;
    productName: string;
    seller: string | null;
    purchaseDate: string;
    price: string | null;
    currency: string;
    orderReference: string | null;
    returnWindows?: BackendReturnWindowDto[];
  } | null;
  warranties?: BackendWarrantyDto[];
}
