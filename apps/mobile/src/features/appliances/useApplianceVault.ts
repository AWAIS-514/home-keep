import { useApplianceVault as useFeatureApplianceVault } from '@homekeep/features/native';

import { services, useServiceAction } from '../../core/services';

export function useApplianceVault() {
  const { run, errorMsg } = useServiceAction();
  const vm = useFeatureApplianceVault(services, run);
  return { ...vm, formError: vm.formError || errorMsg };
}
