import type { AxiosInstance } from 'axios';

import { AUTH_ENDPOINTS } from '../../constants';
import { mapApiError } from '../helpers';

export async function logoutApi(client: AxiosInstance): Promise<void> {
  try {
    await client.post<{ ok: boolean }>(AUTH_ENDPOINTS.LOGOUT);
  } catch (error) {
    throw mapApiError(error);
  }
}
