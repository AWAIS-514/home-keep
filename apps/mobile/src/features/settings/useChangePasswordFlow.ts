import { Alert } from 'react-native';

import { useChangePassword } from '@homekeep/features/native';

import { services, useServiceAction } from '../../core/services';

export function useChangePasswordFlow(onUpdated: () => void) {
  const { run, errorMsg, isPending } = useServiceAction();

  const vm = useChangePassword(services, run, () => {
    Alert.alert('Password Updated', 'Your password has been changed.');
    onUpdated();
  });

  return {
    ...vm,
    displayError: vm.validationError || errorMsg,
    isPending,
  };
}
