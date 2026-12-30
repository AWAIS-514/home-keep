import { StyleSheet } from 'react-native';

import { radii, spacing, type ThemePalette } from '@homekeep/shared';

export function createSplashAuthStyles(palette: ThemePalette) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: palette.bg },
    scroll: {
      flexGrow: 1,
      padding: spacing.xl,
      justifyContent: 'center',
      gap: spacing.lg,
    },
    logoBox: {
      width: 64,
      height: 64,
      borderRadius: radii.xl,
      backgroundColor: palette.obsidian,
      alignSelf: 'center',
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerBlock: { gap: spacing.xs },
    centered: { textAlign: 'center' },
    card: { gap: spacing.md },
    field: { gap: spacing.xs },
    input: {
      borderRadius: radii.md,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm + 2,
      fontSize: 14,
      backgroundColor: palette.surfaceElevated,
      color: palette.ink,
      borderWidth: 1,
      borderColor: palette.border,
    },
    linksRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: spacing.sm,
    },
    forgotRow: {
      alignItems: 'flex-end',
    },
    switchRow: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      gap: spacing.xs,
    },
    feedbackBox: {
      borderRadius: radii.md,
      padding: spacing.sm + 2,
      backgroundColor: palette.copperSoft,
    },
    successBox: {
      borderRadius: radii.md,
      padding: spacing.sm + 2,
      backgroundColor: palette.sageSoft,
    },
  });
}
