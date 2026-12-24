import { Platform, type TextStyle } from 'react-native';

import { type ThemePalette, typography, webFonts } from '@homekeep/shared';

import type { AppTextTone, AppTextVariant } from './app-text.types';

function getWebFont(variant: AppTextVariant): string {
  if (variant === 'mono' || variant === 'eyebrow') return webFonts.mono;
  return variant.startsWith('title') ? webFonts.display : webFonts.body;
}

export function getAppTextStyle(
  palette: ThemePalette,
  variant: AppTextVariant,
  tone: AppTextTone,
): TextStyle {
  const colorMap: Record<AppTextTone, string> = {
    default: palette.ink,
    muted: palette.muted,
    copper: palette.copper,
    sage: palette.sage,
    danger: palette.danger,
    inverse: palette.obsidianInk,
    inverseMuted: palette.obsidianMuted,
  };

  return {
    ...typography[variant],
    ...(Platform.OS === 'web' ? { fontFamily: getWebFont(variant) } : null),
    color: colorMap[tone],
  };
}
