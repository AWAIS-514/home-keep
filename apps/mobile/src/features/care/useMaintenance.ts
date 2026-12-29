import { useRef } from 'react';
import type { BottomSheetModal } from '@gorhom/bottom-sheet';

import {
  MAINTENANCE_TEMPLATES,
  useMaintenance as useFeatureMaintenance,
} from '@homekeep/features/native';

import { services, useServiceAction } from '../../core/services';

export { MAINTENANCE_TEMPLATES };

export function useMaintenance() {
  const { run } = useServiceAction();
  const vm = useFeatureMaintenance(services, run);
  const addSheetRef = useRef<BottomSheetModal | null>(null);

  const openAddSheet = () => {
    addSheetRef.current?.present();
  };

  const closeAddSheet = () => {
    addSheetRef.current?.dismiss();
  };

  const applyTemplate = (tpl: (typeof MAINTENANCE_TEMPLATES)[number]) => {
    vm.applyTemplate(tpl);
    addSheetRef.current?.present();
  };

  const handleAdd = () => {
    if (vm.handleAdd()) addSheetRef.current?.dismiss();
  };

  return {
    ...vm,
    addSheetRef,
    openAddSheet,
    closeAddSheet,
    applyTemplate,
    handleAdd,
  };
}
