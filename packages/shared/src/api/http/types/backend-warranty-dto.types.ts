import type { CoverageState } from '../../schemas';

export interface BackendWarrantyDto {
  id: string;
  userId: string;
  applianceId: string;
  type: 'standard' | 'extended';
  provider: string;
  startDate: string;
  durationMonths: number | null;
  endDate: string;
  isEstimatedEnd: boolean;
  coverageState: CoverageState;
  terms: string | null;
  claimStatus: string;
  claimReference: string | null;
  createdAt: string;
  updatedAt: string;
}
