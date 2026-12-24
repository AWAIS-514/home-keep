import { StyleSheet } from 'react-native';

import { spacing, type ThemePalette } from '@homekeep/shared';

/** Side padding that shrinks on phones. React Native types only know numbers; the web takes CSS. */
export const FLUID_GUTTER = 'clamp(16px, 4vw, 24px)' as unknown as number;

export function createWebLayoutStyles(palette: ThemePalette) {
  return StyleSheet.create({
    page: {
      minHeight: '100vh' as unknown as number,
      flexDirection: 'row',
      backgroundColor: palette.bg,
    },
    mainContent: {
      flex: 1,
      width: '100%',
    },
    container: {
      maxWidth: 1400,
      width: '100%',
      alignSelf: 'center',
      paddingHorizontal: FLUID_GUTTER,
      paddingVertical: FLUID_GUTTER,
      gap: FLUID_GUTTER,
    },
    section: { gap: spacing.xl },
    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg },
    gridCardWrap: { flex: 1, minWidth: 260 },
    gridCard: { flex: 1, minWidth: 260, gap: spacing.md },
    rowBetween: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: spacing.sm,
      flexWrap: 'wrap',
    },
    linkRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      flexWrap: 'wrap',
      flexShrink: 1,
    },
    // Lets long text in a row wrap; React Native elements do not shrink on their own.
    shrink: { flexShrink: 1 },
    /** Rows that share one card, separated by a line. */
    listRow: { paddingVertical: spacing.md, paddingHorizontal: spacing.xl },
    /** Lines a status pill up with the text and buttons beside it. */
    rowPill: { alignSelf: 'center' },
    listDivider: { borderTopWidth: 1, borderTopColor: palette.border },
    card: { gap: spacing.sm },
    compactGap: { gap: spacing.xxs, flexShrink: 1 },
    /** Keeps long forms readable on wide screens. */
    formPage: { width: '100%', maxWidth: 960 },
    narrow: { width: '100%', maxWidth: 640, alignSelf: 'center' },
    formCard: { gap: spacing.lg },
    startBtn: { alignSelf: 'flex-start' },
    centerText: { textAlign: 'center' },
    emptyState: { alignItems: 'center', gap: spacing.md },
  });
}
