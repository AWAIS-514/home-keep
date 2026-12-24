import { StyleSheet, type ViewStyle } from 'react-native';

import { radii, spacing, type ThemePalette } from '@homekeep/shared';

export function createSegmentedToggleStyles(palette: ThemePalette) {
  return StyleSheet.create({
    track: {
      flexDirection: 'row',
      backgroundColor: palette.surfaceElevated,
      borderRadius: radii.md,
      padding: spacing.xs,
      gap: spacing.xs,
    } satisfies ViewStyle,
    tab: {
      flex: 1,
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.md,
      borderRadius: radii.sm,
      alignItems: 'center',
    } satisfies ViewStyle,
    tabActive: {
      backgroundColor: palette.surface,
    } satisfies ViewStyle,
    tabInactive: {
      backgroundColor: 'transparent',
    } satisfies ViewStyle,
  });
}
