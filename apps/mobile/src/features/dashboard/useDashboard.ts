import { useDashboard as useFeatureDashboard } from '@homekeep/features/native';

import { services, useServiceAction } from '../../core/services';

export function useDashboard() {
  const { run } = useServiceAction();
  return useFeatureDashboard(services, run);
}
