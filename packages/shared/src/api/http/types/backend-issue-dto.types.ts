export interface BackendIssueDto {
  id: string;
  userId: string;
  applianceId: string | null;
  productName: string | null;
  title: string;
  errorCode: string | null;
  decoderErrorCodeId: string | null;
  symptoms: string | null;
  troubleshootingAttempted: string | null;
  outcome: string | null;
  status: 'open' | 'investigating' | 'resolved' | 'closed';
  occurredAt: string | null;
  resolvedAt: string | null;
  createdAt: string;
  updatedAt: string;
}
