import { useAdminConsole as useFeatureAdminConsole } from '@homekeep/features/native';

import { services, useServiceAction } from '../../core/services';

export function useAdminConsole() {
  const { run } = useServiceAction();
  return useFeatureAdminConsole(services, run);
}
