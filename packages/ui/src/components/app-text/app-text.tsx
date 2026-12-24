import React from 'react';
import { Text } from 'react-native';

import { usePalette } from '../../usePalette';
import { getAppTextStyle } from './app-text.styles';
import type { AppTextProps } from './app-text.types';

export function AppText({
  variant = 'body',
  tone = 'default',
  style,
  ...rest
}: AppTextProps): React.JSX.Element {
  const palette = usePalette();
  const baseStyle = getAppTextStyle(palette, variant, tone);

  return <Text style={[baseStyle, style]} {...rest} />;
}
