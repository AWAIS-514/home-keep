import React from 'react';
import Svg, { Circle, Path } from 'react-native-svg';

import { usePalette } from '@homekeep/ui';

import type { BrandMarkProps } from './types';

/** The HomeKeep roof and H mark matching the Web BrandMark. */
export function BrandMark({ size = 28 }: BrandMarkProps): React.JSX.Element {
  const palette = usePalette();
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path
        d="M5.5 14 16 6l10.5 8M9.5 14.5v10M22.5 14.5v10M9.5 19.5h13"
        stroke={palette.obsidianInk}
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx={16} cy={11.5} r={2.2} fill={palette.accent} />
    </Svg>
  );
}
