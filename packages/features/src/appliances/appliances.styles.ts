import { StyleSheet } from 'react-native';

import { radii, spacing, type ThemePalette } from '@homekeep/shared';

export function createWebAppliancesStyles(palette: ThemePalette) {
  return StyleSheet.create({
    identity: {
      flexDirection: 'row',
      alignItems: 'center',
      flexShrink: 1,
      gap: spacing.lg,
    },
    identityText: {
      flexShrink: 1,
      gap: spacing.xs,
    },
    card: { flex: 1, gap: spacing.lg },
    cardFooter: {
      marginTop: 'auto',
      paddingTop: spacing.md,
      borderTopWidth: 1,
      borderTopColor: palette.border,
    },
  });
}
