import type { AxiosInstance } from 'axios';

import { AUTH_ENDPOINTS } from '../../constants';
import type { User } from '../../schemas';
import { mapApiError, mapBackendUser } from '../helpers';
import type { BackendSafeUserView } from '../types';

export async function getMeApi(client: AxiosInstance): Promise<User> {
  try {
    const { data } = await client.get<{ user: BackendSafeUserView }>(AUTH_ENDPOINTS.ME);
    return mapBackendUser(data.user);
  } catch (error) {
    throw mapApiError(error);
  }
}
