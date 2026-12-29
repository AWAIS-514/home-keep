import { useApplianceProfile as useFeatureApplianceProfile } from '@homekeep/features/native';

import { services, useServiceAction } from '../../core/services';

export type {
  ClaimStatusValue,
  MobileProfileTab,
  MobileReminderTarget,
} from '@homekeep/features/native';

export function useApplianceProfile(applianceId: string) {
  const { run } = useServiceAction();
  return useFeatureApplianceProfile(applianceId, services, run);
}
