import { StyleSheet } from 'react-native';

import { radii, spacing, type ThemePalette } from '@homekeep/shared';

import { FLUID_GUTTER } from '../../styles/layout.styles';

export function createWebAuthStyles(palette: ThemePalette) {
  const form = { display: 'flex', flexDirection: 'column', gap: spacing.md } as const;
  return {
    form,
    ...StyleSheet.create({
      wrapper: {
        maxWidth: 460,
        width: '100%',
        alignSelf: 'center',
        gap: spacing.lg,
      },
      card: { gap: spacing.md, padding: FLUID_GUTTER },
      linksRow: {
        flexDirection: 'row',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: spacing.lg,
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
