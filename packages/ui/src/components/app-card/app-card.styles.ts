import { Platform, type ViewStyle } from 'react-native';

import { radii, spacing, type ThemePalette } from '@homekeep/shared';

import type { AppCardVariant } from './app-card.types';

const isWeb = Platform.OS === 'web';

// React Native types do not know CSS gradients; React Native Web passes them on.
const WEB_BANNER = {
  backgroundImage: [
    'radial-gradient(110% 110% at 95% 0%, rgba(232, 93, 42, 0.28) 0%, transparent 55%)',
    'radial-gradient(100% 100% at 0% 100%, rgba(31, 122, 90, 0.22) 0%, transparent 50%)',
    'linear-gradient(145deg, #1A1917 0%, #11100F 100%)',
  ].join(', '),
} as ViewStyle;

export function getAppCardStyle(
  palette: ThemePalette,
  variant: AppCardVariant,
  padded: boolean,
): ViewStyle {
  const variantStyles: Record<AppCardVariant, ViewStyle> = {
    default: {
      backgroundColor: palette.surface,
      borderColor: palette.border,
      borderWidth: 1,
    },
    obsidian: {
      backgroundColor: palette.obsidian,
      borderColor: palette.obsidianBorder,
      borderWidth: 1,
      ...(isWeb ? WEB_BANNER : null),
    },
    subtle: {
      backgroundColor: palette.surfaceElevated,
      borderColor: palette.border,
      borderWidth: 1,
    },
    copperSoft: {
      backgroundColor: palette.copperSoft,
      borderColor: palette.copper,
      borderWidth: 1,
    },
  };

  return {
    borderRadius: isWeb ? radii.lg : radii.xl,
    padding: padded ? (isWeb ? spacing.xl : spacing.lg) : 0,
    ...variantStyles[variant],
  };
}
