import React from 'react';
import { View } from 'react-native';

import { usePalette } from '../../usePalette';
import { getProgressFillStyle, getProgressTrackStyle } from './progress-bar.styles';
import type { ProgressBarProps } from './progress-bar.types';

export function ProgressBar({
  value,
  tone = 'sage',
  height = 6,
  style,
}: ProgressBarProps): React.JSX.Element {
  const palette = usePalette();
  const clamped = Math.max(0, Math.min(100, value));
  const trackStyle = getProgressTrackStyle(palette, height);
  const fillStyle = getProgressFillStyle(palette, tone, clamped);

  return (
    <View style={[trackStyle, style]}>
      <View style={fillStyle} />
    </View>
  );
}
