import { useOnboarding } from '@homekeep/features/native';

import { services, useServiceAction } from '../../core/services';

export function useOnboardingFlow(onComplete: () => void) {
  const { run, errorMsg, isPending } = useServiceAction();
  const vm = useOnboarding(services, run, onComplete);

  return {
    ...vm,
    displayError: vm.validationError || errorMsg,
    isPending,
  };
}
