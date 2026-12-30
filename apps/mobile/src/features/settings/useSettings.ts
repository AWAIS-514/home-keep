import { useRef } from 'react';
import type { BottomSheetModal } from '@gorhom/bottom-sheet';

import { useSettings as useFeatureSettings } from '@homekeep/features/native';

import { services, useServiceAction } from '../../core/services';
import { clearAuthTokens } from '../../core/storage';

export function useSettings(onSignedOut: () => void) {
  const { run, errorMsg, setErrorMsg, isPending } = useServiceAction();
  const deleteSheetRef = useRef<BottomSheetModal | null>(null);
  const vm = useFeatureSettings(onSignedOut, services, run, () =>
    clearAuthTokens().catch(() => undefined),
  );

  const openDeleteSheet = () => {
    setErrorMsg('');
    vm.openDeleteModal();
    deleteSheetRef.current?.present();
  };

  const closeDeleteSheet = () => {
    setErrorMsg('');
    vm.closeDeleteModal();
    deleteSheetRef.current?.dismiss();
  };

  const confirmDeleteFromSheet = async () => {
    const deleted = await vm.confirmDeleteAccount();
    if (deleted) {
      deleteSheetRef.current?.dismiss();
    }
  };

  return {
    ...vm,
    errorMsg: vm.isDeleteModalOpen ? '' : errorMsg,
    deleteError: vm.deleteError || (vm.isDeleteModalOpen ? errorMsg : ''),
    isPending,
    deleteSheetRef,
    openDeleteSheet,
    closeDeleteSheet,
    confirmDeleteFromSheet,
  };
}
