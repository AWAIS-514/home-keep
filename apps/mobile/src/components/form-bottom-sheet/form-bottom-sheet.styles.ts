import { StyleSheet } from 'react-native';

import { radii, spacing, type ThemePalette } from '@homekeep/shared';

export function createFormBottomSheetStyles(palette: ThemePalette, bottomInset = 0) {
  return StyleSheet.create({
    sheetBg: {
      backgroundColor: palette.surface,
      borderTopLeftRadius: radii.xxl,
      borderTopRightRadius: radii.xxl,
    },
    sheetHandle: {
      backgroundColor: palette.border,
      width: 44,
    },
    content: {
      padding: spacing.lg,
      paddingBottom: Math.max(bottomInset, spacing.md) + spacing.xl,
      gap: spacing.md,
    },
    safeBody: {
      gap: spacing.md,
    },
    headerRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: spacing.sm,
    },
    closeBtn: {
      width: 34,
      height: 34,
      borderRadius: radii.full,
      backgroundColor: palette.surfaceElevated,
      borderWidth: 1,
      borderColor: palette.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
}
