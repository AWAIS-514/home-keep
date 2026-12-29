import type React from 'react';
import type { BottomSheetModal } from '@gorhom/bottom-sheet';

export interface FormBottomSheetProps {
  sheetRef: React.RefObject<BottomSheetModal | null>;
  title: string;
  onClose: () => void;
  snapPoints?: readonly string[];
  children: React.ReactNode;
}
