import { Platform, StyleSheet, type TextStyle, type ViewStyle } from 'react-native';

import { radii, spacing, type ThemePalette } from '@homekeep/shared';

export function createSearchBarStyles(palette: ThemePalette) {
  const webInputReset =
    Platform.OS === 'web'
      ? ({ outlineStyle: 'none', outlineWidth: 0, boxShadow: 'none' } as unknown as TextStyle)
      : {};

  return StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: palette.surface,
      borderColor: palette.border,
      borderWidth: 1,
      borderRadius: radii.lg,
      paddingHorizontal: spacing.lg,
      height: 48,
      gap: spacing.sm,
    } satisfies ViewStyle,
    input: {
      flex: 1,
      color: palette.ink,
      fontSize: 14,
      paddingVertical: 0,
      borderWidth: 0,
      backgroundColor: 'transparent',
      ...webInputReset,
    } satisfies TextStyle,
  });
}
