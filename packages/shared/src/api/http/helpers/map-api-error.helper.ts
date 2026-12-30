import axios from 'axios';

import { ServiceError, type ServiceErrorCode } from '../../../services/service-error';

interface BackendErrorPayload {
  error?: string;
  message?: string;
  issues?: Array<{ path?: string; message?: string }>;
}

function toServiceErrorCode(
  status: number | undefined,
  backendCode: string | undefined,
): ServiceErrorCode {
  if (status === 401 || backendCode === 'unauthorized' || backendCode === 'invalid_token') {
    return 'unauthenticated';
  }
  if (status === 403 || backendCode === 'forbidden' || backendCode === 'account_suspended') {
    return 'forbidden';
  }
  if (status === 404 || backendCode === 'not_found') {
    return 'not_found';
  }
  if (status === 409 || backendCode === 'email_in_use') {
    return 'conflict';
  }
  return 'invalid_input';
}

export function mapApiError(error: unknown): ServiceError {
  if (error instanceof ServiceError) return error;

  if (axios.isAxiosError<BackendErrorPayload>(error)) {
    const status = error.response?.status;
    const payload = error.response?.data;
    const issueMsg = payload?.issues?.[0]?.message;
    const message =
      issueMsg ||
      payload?.message ||
      (error.code === 'ECONNABORTED' ? 'Request timed out. Please try again.' : error.message) ||
      'Something went wrong. Please try again.';

    return new ServiceError(toServiceErrorCode(status, payload?.error), message);
  }

  return new ServiceError(
    'invalid_input',
    error instanceof Error ? error.message : 'Something went wrong. Please try again.',
  );
}
