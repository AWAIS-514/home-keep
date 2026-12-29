import { useHousehold as useFeatureHousehold } from '@homekeep/features/native';

import { services, useServiceAction } from '../../core/services';

export function useHousehold() {
  const { run } = useServiceAction();
  return useFeatureHousehold(services, run);
}
