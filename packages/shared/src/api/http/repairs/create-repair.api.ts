import type { AxiosInstance } from 'axios';
import { REPAIRS_ENDPOINTS } from '../../constants';
import type { BackendRepairDto, BackendReplacedPartDto } from '../types';

export interface CreateRepairApiInput {
  applianceId: string;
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
  repairDate: string;
  status?: BackendRepairDto['status'];
  notes?: string | null;
}

export async function createRepairApi(
  client: AxiosInstance,
  payload: CreateRepairApiInput,
): Promise<BackendRepairDto> {
  const { data } = await client.post<{ repair: BackendRepairDto }>(
    REPAIRS_ENDPOINTS.create,
    payload,
  );
  return data.repair;
}
