export interface BackendReplacedPartDto {
  name: string;
  partNumber?: string | null;
  quantity?: number;
  cost?: string | number | null;
}

export interface BackendRepairDto {
  id: string;
  userId: string;
  applianceId: string;
  issueId: string | null;
  technicianName: string | null;
  serviceProvider: string | null;
  technicianPhone: string | null;
  technicianEmail: string | null;
  replacedParts: BackendReplacedPartDto[] | null;
  outcome: string | null;
  diagnosis: string | null;
  labourCost: string | number | null;
  partsCost: string | number | null;
  totalCost: string | number | null;
  currency: string;
  repairDate: string;
  status:
    | 'planned'
    | 'scheduled'
    | 'awaiting_technician'
    | 'awaiting_parts'
    | 'in_progress'
    | 'completed'
    | 'cancelled';
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}
