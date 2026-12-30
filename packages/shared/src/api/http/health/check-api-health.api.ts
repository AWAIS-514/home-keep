import type { AxiosInstance } from 'axios';

import { AUTH_ENDPOINTS } from '../../constants';
import type { ApiHealthResponse } from '../types';

export async function checkApiHealth(client: AxiosInstance): Promise<ApiHealthResponse> {
  const { data } = await client.get<ApiHealthResponse>(AUTH_ENDPOINTS.HEALTH);
  return data;
}
