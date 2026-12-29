import { useMemo } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { usePalette } from '@homekeep/ui';

import { createFormBottomSheetStyles } from './form-bottom-sheet.styles';
import type { FormBottomSheetProps } from './types';

export function useFormBottomSheet({
  snapPoints: customSnaps,
}: Pick<FormBottomSheetProps, 'snapPoints'>) {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const styles = createFormBottomSheetStyles(palette, insets.bottom);
  const snapPoints = useMemo(() => [...(customSnaps ?? ['78%', '92%'])], [customSnaps]);

  return { styles, snapPoints, palette };
}
