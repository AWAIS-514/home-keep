import { type ViewStyle } from 'react-native';

import { radii, type ThemePalette } from '@homekeep/shared';

export function getProgressTrackStyle(palette: ThemePalette, height: number): ViewStyle {
  return {
    width: '100%',
    height,
    borderRadius: radii.full,
    backgroundColor: palette.surfaceElevated,
    overflow: 'hidden',
  };
}

export function getProgressFillStyle(
  palette: ThemePalette,
  tone: 'sage' | 'copper' | 'obsidian',
  clampedPercent: number,
): ViewStyle {
  const fillColor =
    tone === 'copper' ? palette.copper : tone === 'obsidian' ? palette.obsidian : palette.sage;

  return {
    width: `${clampedPercent}%`,
    height: '100%',
    borderRadius: radii.full,
    backgroundColor: fillColor,
  };
}
