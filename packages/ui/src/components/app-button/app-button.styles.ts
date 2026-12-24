import { Platform, StyleSheet, type ViewStyle } from 'react-native';

import { radii, spacing, type ThemePalette } from '@homekeep/shared';

import type { AppButtonVariant } from './app-button.types';

const isWeb = Platform.OS === 'web';

export function getAppButtonStyle(
  palette: ThemePalette,
  variant: AppButtonVariant,
  isDisabled: boolean,
  size: 'md' | 'sm' = 'md',
): ViewStyle {
  const variantMap: Record<AppButtonVariant, ViewStyle> = {
    primary: { backgroundColor: palette.accentFill },
    obsidian: { backgroundColor: palette.obsidian },
    secondary: {
      backgroundColor: palette.surface,
      borderWidth: 1,
      borderColor: palette.border,
    },
    ghost: { backgroundColor: 'transparent' },
  };

  return {
    borderRadius: size === 'sm' ? radii.sm : radii.md,
    paddingVertical: size === 'sm' ? (isWeb ? 6 : spacing.sm) : isWeb ? 10 : spacing.md,
    paddingHorizontal: size === 'sm' ? spacing.md : spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    opacity: isDisabled ? 0.6 : 1,
    ...variantMap[variant],
  };
}

export const appButtonStaticStyles = StyleSheet.create({
  pressed: { opacity: 0.85 },
  hovered: { opacity: 0.92 },
});
