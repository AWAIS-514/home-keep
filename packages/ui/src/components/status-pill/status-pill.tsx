import React from 'react';
import { Platform, View } from 'react-native';

import { usePalette } from '../../usePalette';
import { AppText, type AppTextTone } from '../app-text';
import { getStatusDotStyle, getStatusPillStyle } from './status-pill.styles';
import type { StatusPillProps, StatusPillTone } from './status-pill.types';

const isWeb = Platform.OS === 'web';

const TEXT_TONE_MAP: Record<StatusPillTone, AppTextTone> = {
  sage: 'sage',
  copper: 'copper',
  danger: 'danger',
  neutral: 'muted',
};

export function StatusPill({ label, tone = 'neutral', style }: StatusPillProps): React.JSX.Element {
  const palette = usePalette();
  const containerStyle = getStatusPillStyle(palette, tone);

  return (
    <View style={[containerStyle, style]}>
      {isWeb && tone !== 'neutral' ? <View style={getStatusDotStyle(palette, tone)} /> : null}
      <AppText variant={isWeb ? 'mono' : 'caption'} tone={TEXT_TONE_MAP[tone]}>
        {label}
      </AppText>
    </View>
  );
}
