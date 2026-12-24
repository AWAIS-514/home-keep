import React, { useCallback, useMemo } from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {
  BottomSheetBackdrop,
  type BottomSheetBackdropProps,
  BottomSheetModal,
  BottomSheetScrollView,
} from '@gorhom/bottom-sheet';

import { AppText, usePalette } from '@homekeep/ui';

import { createFormBottomSheetStyles } from './form-bottom-sheet.styles';

export interface FormBottomSheetProps {
  sheetRef: React.RefObject<BottomSheetModal | null>;
  title: string;
  onClose: () => void;
  snapPoints?: readonly string[];
  children: React.ReactNode;
}

export function FormBottomSheet({
  sheetRef,
  title,
  onClose,
  snapPoints: customSnaps,
  children,
}: FormBottomSheetProps): React.JSX.Element {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const styles = createFormBottomSheetStyles(palette, insets.bottom);
  const snapPoints = useMemo(() => [...(customSnaps ?? ['78%', '92%'])], [customSnaps]);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        pressBehavior="close"
      />
    ),
    [],
  );

  return (
    <BottomSheetModal
      ref={sheetRef}
      index={0}
      snapPoints={snapPoints}
      enableDynamicSizing={false}
      backdropComponent={renderBackdrop}
      backgroundStyle={styles.sheetBg}
      handleIndicatorStyle={styles.sheetHandle}
      keyboardBehavior="interactive"
      keyboardBlurBehavior="restore"
    >
      <BottomSheetScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.headerRow}>
          <AppText variant="titleSm">{title}</AppText>
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Close"
            style={styles.closeBtn}
          >
            <Ionicons name="close" size={20} color={palette.ink} />
          </Pressable>
        </View>
        {children}
      </BottomSheetScrollView>
    </BottomSheetModal>
  );
}
