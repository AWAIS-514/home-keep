import { StyleSheet } from 'react-native';

import { radii, spacing, type ThemePalette } from '@homekeep/shared';

import { FLUID_GUTTER } from '../../styles/layout.styles';

export function createWebAuthStyles(palette: ThemePalette) {
  const form = { display: 'flex', flexDirection: 'column', gap: spacing.md } as const;
  return {
    form,
    ...StyleSheet.create({
      wrapper: {
        maxWidth: 440,
        width: '100%',
        alignSelf: 'center',
        paddingVertical: spacing.xxl,
        gap: spacing.lg,
      },
      brandHeader: {
        alignItems: 'center',
        gap: spacing.xs,
      },
      brandBadge: {
        width: 52,
        height: 52,
        borderRadius: radii.xl,
        backgroundColor: palette.obsidian,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: spacing.xs,
      },
      centered: { textAlign: 'center' },
      card: {
        gap: spacing.md,
        padding: FLUID_GUTTER,
        borderRadius: radii.xl,
      },
      linksRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: spacing.md,
      },
      forgotRow: {
        alignItems: 'flex-end',
      },
      errorBanner: {
        borderRadius: radii.md,
        padding: spacing.sm + 2,
        backgroundColor: palette.copperSoft,
      },
      successBanner: {
        borderRadius: radii.md,
        padding: spacing.sm + 2,
        backgroundColor: palette.sageSoft,
      },
    }),
  };
}
