import { useReceiptsList as useFeatureReceiptsList } from '@homekeep/features/native';

import { services, useServiceAction } from '../../core/services';

export function useReceiptsList() {
  const { run } = useServiceAction();
  return useFeatureReceiptsList(services, run);
}
