import type { AxiosInstance } from 'axios';
import { ISSUES_ENDPOINTS } from '../../constants';
import type { BackendIssueDto } from '../types';

export interface CreateIssueApiInput {
  applianceId?: string | null;
  productName?: string | null;
  title?: string;
  errorCode?: string | null;
  decoderErrorCodeId?: string | null;
  symptoms?: string | null;
  troubleshootingAttempted?: string | null;
  outcome?: string | null;
  status?: BackendIssueDto['status'];
  occurredAt?: string | null;
}

export async function createIssueApi(
  client: AxiosInstance,
  payload: CreateIssueApiInput,
): Promise<BackendIssueDto> {
  const { data } = await client.post<{ issue: BackendIssueDto }>(
    ISSUES_ENDPOINTS.create,
    payload,
  );
  return data.issue;
}
