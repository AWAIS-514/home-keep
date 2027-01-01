export interface BackendReturnWindowDto {
  id: string;
  userId: string;
  purchaseId: string;
  deadline: string;
  sellerPolicyNote: string | null;
  status: 'open' | 'returned' | 'exchanged' | 'expired';
  isPastDeadline: boolean;
  isExpiringSoon: boolean;
  createdAt: string;
  updatedAt: string;
}
