import React from 'react';
import { View } from 'react-native';

import { usePalette } from '../../usePalette';
import { getAppCardStyle } from './app-card.styles';
import type { AppCardProps } from './app-card.types';

export function AppCard({
  variant = 'default',
  padded = true,
  style,
  ...rest
}: AppCardProps): React.JSX.Element {
  const palette = usePalette();
  const baseStyle = getAppCardStyle(palette, variant, padded);

  return <View style={[baseStyle, style]} {...rest} />;
}
