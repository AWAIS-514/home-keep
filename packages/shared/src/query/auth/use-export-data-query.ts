import { useQuery } from '@tanstack/react-query';
import type { AxiosInstance } from 'axios';

import { type AccountExportApiResult, exportDataApi } from '../../api/http';
import { authKeys } from '../query-keys';

export function useExportDataQuery(client: AxiosInstance, enabled = false) {
  return useQuery<AccountExportApiResult, Error>({
    queryKey: authKeys.exportData(),
    queryFn: () => exportDataApi(client),
    enabled,
  });
}
