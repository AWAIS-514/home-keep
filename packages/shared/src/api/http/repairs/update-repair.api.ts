import type { AxiosInstance } from 'axios';
import { REPAIRS_ENDPOINTS } from '../../constants';
import type { BackendRepairDto, BackendReplacedPartDto } from '../types';

export interface UpdateRepairApiInput {
  issueId?: string | null;
  technicianName?: string | null;
  serviceProvider?: string | null;
  technicianPhone?: string | null;
  technicianEmail?: string | null;
  replacedParts?: BackendReplacedPartDto[] | null;
  outcome?: string | null;
  diagnosis?: string | null;
  labourCost?: string | number | null;
  partsCost?: string | number | null;
  totalCost?: string | number | null;
  currency?: string;
  repairDate?: string;
  status?: BackendRepairDto['status'];
  notes?: string | null;
}

export async function updateRepairApi(
  client: AxiosInstance,
  id: string,
  payload: UpdateRepairApiInput,
): Promise<BackendRepairDto> {
  const { data } = await client.patch<{ repair: BackendRepairDto }>(
    REPAIRS_ENDPOINTS.update(id),
    payload,
  );
  return data.repair;
}
