import type { AxiosInstance } from 'axios';
import { ISSUES_ENDPOINTS } from '../../constants';
import type { BackendIssueDto } from '../types';

export interface UpdateIssueApiInput {
  applianceId?: string;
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

export async function updateIssueApi(
  client: AxiosInstance,
  id: string,
  payload: UpdateIssueApiInput,
): Promise<BackendIssueDto> {
  const { data } = await client.patch<{ issue: BackendIssueDto }>(
    ISSUES_ENDPOINTS.update(id),
    payload,
  );
  return data.issue;
}
