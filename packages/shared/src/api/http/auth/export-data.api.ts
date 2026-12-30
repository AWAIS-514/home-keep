import type { AxiosInstance } from 'axios';

import { AUTH_ENDPOINTS } from '../../constants';
import { mapApiError, mapBackendUser } from '../helpers';
import type { AccountExportApiResult, BackendSafeUserView } from '../types';

export async function exportDataApi(client: AxiosInstance): Promise<AccountExportApiResult> {
  try {
    const { data } = await client.get<{ exportedAt: string; account: BackendSafeUserView }>(
      AUTH_ENDPOINTS.EXPORT_DATA,
    );
    return {
      exportedAt: data.exportedAt,
      profile: mapBackendUser(data.account),
    };
  } catch (error) {
    throw mapApiError(error);
  }
}
