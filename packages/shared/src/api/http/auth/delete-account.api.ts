import type { AxiosInstance } from 'axios';

import { AUTH_ENDPOINTS } from '../../constants';
import { mapApiError } from '../helpers';

export async function deleteAccountApi(client: AxiosInstance, password: string): Promise<string> {
  if (!password) {
    throw mapApiError(new Error('Password confirmation is required.'));
  }

  try {
    const { data } = await client.delete<{ message: string }>(AUTH_ENDPOINTS.ME, {
      data: { password },
    });
    return data.message;
  } catch (error) {
    throw mapApiError(error);
  }
}
