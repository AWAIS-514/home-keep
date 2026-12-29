import { useErrorDecoder as useFeatureErrorDecoder } from '@homekeep/features/native';

import { services, useServiceAction } from '../../core/services';

export type { DecoderPickerField } from '@homekeep/features/native';
export { getMobileApplicabilityMeta } from '@homekeep/features/native';

export function useErrorDecoder() {
  const { run } = useServiceAction();
  return useFeatureErrorDecoder(services, run);
}
