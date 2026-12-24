import { Platform, type ViewStyle } from 'react-native';

import { radii, spacing, type ThemePalette } from '@homekeep/shared';

import type { StatusPillTone } from './status-pill.types';

export function getStatusPillStyle(palette: ThemePalette, tone: StatusPillTone): ViewStyle {
  const bgMap: Record<StatusPillTone, string> = {
    sage: palette.sageSoft,
    copper: palette.copperSoft,
    danger: palette.dangerSoft,
    neutral: palette.surfaceElevated,
  };

  // The web design uses a squarer badge with a dot.
  if (Platform.OS === 'web') {
    return {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: bgMap[tone],
      borderRadius: 6,
      paddingHorizontal: 10,
      paddingVertical: 3,
      alignSelf: 'flex-start',
    };
  }

  return {
    backgroundColor: bgMap[tone],
    borderRadius: radii.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    alignSelf: 'flex-start',
  };
}

export function getStatusDotStyle(palette: ThemePalette, tone: StatusPillTone): ViewStyle {
  const colorMap: Record<StatusPillTone, string> = {
    sage: palette.sage,
    copper: palette.copper,
    danger: palette.danger,
    neutral: palette.muted,
  };
  return { width: 6, height: 6, borderRadius: radii.full, backgroundColor: colorMap[tone] };
}
