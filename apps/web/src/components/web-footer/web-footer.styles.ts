import { StyleSheet } from 'react-native';

import { radii, spacing, type ThemePalette } from '@homekeep/shared';

import { FLUID_GUTTER } from '../../styles/layout.styles';

export function createWebFooterStyles(palette: ThemePalette) {
  return StyleSheet.create({
    slim: {
      maxWidth: 1400,
      width: '100%',
      alignSelf: 'center',
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      gap: spacing.sm,
      paddingHorizontal: FLUID_GUTTER,
      paddingVertical: spacing.lg,
    },
    footer: {
      backgroundColor: palette.surface,
      borderTopWidth: 1,
      borderTopColor: palette.border,
      marginTop: spacing.xl,
    },
    footerInner: {
      maxWidth: 1400,
      width: '100%',
      alignSelf: 'center',
      paddingHorizontal: FLUID_GUTTER,
      paddingVertical: FLUID_GUTTER,
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.xxl,
    },
    footerCol: { flexGrow: 1, flexBasis: 200, gap: spacing.sm },
    brandBtn: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm + 2 },
    brandMark: {
      width: 36,
      height: 36,
      borderRadius: radii.md,
      backgroundColor: palette.obsidian,
      alignItems: 'center',
      justifyContent: 'center',
    },
    // Narrow enough for both link columns to sit side by side on a phone.
    linkCol: { flexGrow: 1, flexBasis: 128, gap: spacing.sm },
    footerLinkList: { gap: spacing.sm, alignItems: 'flex-start' },
    footerBottom: { borderTopWidth: 1, borderTopColor: palette.border },
    footerCopyright: {
      maxWidth: 1400,
      width: '100%',
      alignSelf: 'center',
      paddingVertical: spacing.lg,
      paddingHorizontal: FLUID_GUTTER,
    },
  });
}
