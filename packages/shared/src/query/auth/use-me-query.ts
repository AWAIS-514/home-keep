import { useQuery } from '@tanstack/react-query';
import type { AxiosInstance } from 'axios';

import { getMeApi } from '../../api/http';
import type { User } from '../../api/schemas';
import { authKeys } from '../query-keys';

export function useMeQuery(client: AxiosInstance, enabled = true) {
  return useQuery<User, Error>({
    queryKey: authKeys.me(),
    queryFn: () => getMeApi(client),
    enabled,
  });
}
