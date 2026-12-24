import { StyleSheet } from 'react-native';

import { radii, spacing, type ThemePalette } from '@homekeep/shared';

export function createDecoderStyles(palette: ThemePalette) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: palette.bg },
    scroll: { padding: spacing.lg, paddingBottom: 110, gap: spacing.md },
    header: { gap: spacing.xs },
    selectorCard: { gap: spacing.sm },
    selectorRow: { flexDirection: 'row', gap: spacing.sm },
    selectorTile: {
      flex: 1,
      minWidth: 0,
      borderRadius: radii.md,
      borderWidth: 1,
      borderColor: palette.border,
      backgroundColor: palette.surfaceElevated,
      paddingHorizontal: spacing.sm + 2,
      paddingVertical: spacing.sm,
      gap: 2,
    },
    selectorValRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.xs,
    },
    selectorValueText: {
      flex: 1,
      minWidth: 0,
    },
    pickerOption: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      borderRadius: radii.md,
      borderWidth: 1,
      borderColor: palette.border,
      backgroundColor: palette.surfaceElevated,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.md,
    },
    pickerOptionActive: {
      backgroundColor: palette.obsidian,
      borderColor: palette.obsidian,
    },
    section: { gap: spacing.md },
    card: { gap: spacing.sm },
    heroCodeCard: { padding: spacing.xl, gap: spacing.sm },
    rowBetween: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: spacing.sm,
    },
    stepRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
    stepBadge: {
      width: 24,
      height: 24,
      borderRadius: radii.full,
      backgroundColor: palette.sageSoft,
      alignItems: 'center',
      justifyContent: 'center',
    },
    stepText: { flex: 1, minWidth: 0 },
    actionRow: { flexDirection: 'row', gap: spacing.sm },
    flexOne: { flex: 1 },
  });
}
