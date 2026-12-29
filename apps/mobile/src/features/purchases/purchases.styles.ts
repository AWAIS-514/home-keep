import { StyleSheet } from 'react-native';

import { radii, spacing, type ThemePalette } from '@homekeep/shared';

export function createPurchasesStyles(palette: ThemePalette) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: palette.bg },
    header: { padding: spacing.lg, gap: spacing.md },
    list: {
      paddingHorizontal: spacing.lg,
      paddingBottom: 110,
      gap: spacing.md,
    },
    scroll: { padding: spacing.lg, paddingBottom: 110, gap: spacing.lg },
    scanScroll: {
      padding: spacing.lg,
      paddingBottom: spacing.xxl,
      gap: spacing.lg,
    },
    scanCard: { gap: spacing.sm },
    formCard: { gap: spacing.md },
    rowBetween: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: spacing.sm,
    },
    row: { flexDirection: 'row', gap: spacing.md },
    wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
    flexOne: { flex: 1 },
    field: { gap: spacing.xs },
    input: {
      borderRadius: radii.md,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm + 2,
      fontSize: 14,
      backgroundColor: palette.surfaceElevated,
      color: palette.ink,
    },
    purchaseCard: { gap: spacing.sm },
    cardActions: { flexDirection: 'row', gap: spacing.sm },
    filterChipGroup: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
    },
  });
}
