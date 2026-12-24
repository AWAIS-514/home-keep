import { StyleSheet } from 'react-native';

import { radii, spacing, type ThemePalette } from '@homekeep/shared';

export function createFloatingPillDockStyles(
  palette: ThemePalette,
  bottomInset: number,
  slotWidth: number,
) {
  return StyleSheet.create({
    wrapper: {
      position: 'absolute',
      left: spacing.lg,
      right: spacing.lg,
      bottom: Math.max(bottomInset, spacing.md) + spacing.sm,
      alignItems: 'center',
    },
    dock: {
      width: '100%',
      borderRadius: radii.xxl,
      borderWidth: 1,
      backgroundColor: palette.dockBg,
      borderColor: palette.dockBorder,
      padding: 6,
      flexDirection: 'row',
      alignItems: 'center',
      position: 'relative',
      shadowColor: palette.shadow,
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.35,
      shadowRadius: 20,
      elevation: 10,
    },
    activeIndicator: {
      position: 'absolute',
      top: 6,
      bottom: 6,
      left: 6,
      width: slotWidth > 0 ? slotWidth : undefined,
      borderRadius: radii.xl,
      backgroundColor: palette.copper,
    },
    item: {
      flex: 1,
      height: 48,
      borderRadius: radii.xl,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 2,
      zIndex: 1,
    },
    activeLabel: {
      color: palette.white,
      fontSize: 10,
      fontWeight: '700',
    },
    inactiveLabel: {
      color: palette.dockInactiveInk,
      fontSize: 10,
      fontWeight: '500',
    },
  });
}
