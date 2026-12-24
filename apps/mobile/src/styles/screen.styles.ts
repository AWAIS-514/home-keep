import { StyleSheet } from 'react-native';

import { radii, spacing, type ThemePalette } from '@homekeep/shared';

export function createScreenStyles(palette: ThemePalette) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: palette.bg },
    scroll: { padding: spacing.lg, gap: spacing.md, paddingBottom: 72 },
    scrollWithDock: { padding: spacing.lg, gap: spacing.md, paddingBottom: 120 },
    card: { gap: spacing.md },
    compactCard: { gap: spacing.xs },
    rowBetween: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: spacing.sm,
    },
    formRow: { flexDirection: 'row', gap: spacing.sm },
    wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, alignItems: 'center' },
    flexOne: { flex: 1 },
    input: {
      borderRadius: radii.md,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm + 2,
      fontSize: 14,
      backgroundColor: palette.surfaceElevated,
      color: palette.ink,
    },
    sectionDivider: {
      gap: spacing.xs,
      paddingTop: spacing.sm,
      borderTopWidth: 1,
      borderTopColor: palette.border,
    },
    info: { flex: 1, minWidth: 0, gap: spacing.xxs },
    hubRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
    },
    hubIconBadge: {
      width: 42,
      height: 42,
      borderRadius: radii.md,
      backgroundColor: palette.copperSoft,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
}
