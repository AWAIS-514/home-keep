import { useSettings as useFeatureSettings } from '@homekeep/features/native';

import { services, useServiceAction } from '../../core/services';
import { clearAuthTokens } from '../../core/storage';

export function useSettings(onSignedOut: () => void) {
  const { run } = useServiceAction();
  return useFeatureSettings(onSignedOut, services, run, () =>
    clearAuthTokens().catch(() => undefined),
  );
}
