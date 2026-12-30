import type { AxiosInstance } from 'axios';

import { AUTH_ENDPOINTS } from '../../constants';
import { mapApiError } from '../helpers';

export async function resendVerificationApi(
  client: AxiosInstance,
  email: string,
): Promise<string> {
  const trimmed = email.trim();
  if (!trimmed) {
    throw mapApiError(new Error('Email address is required.'));
  }

  try {
    const { data } = await client.post<{ message: string }>(
      AUTH_ENDPOINTS.RESEND_VERIFICATION,
      { email: trimmed },
    );
    return data.message;
  } catch (error) {
    throw mapApiError(error);
  }
}
