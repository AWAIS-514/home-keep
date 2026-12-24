import React from 'react';

import { radii } from '@homekeep/shared';
import { usePalette } from '@homekeep/ui';

import { Icon, type IconName } from './Icon';

export type IconTileTone = 'copper' | 'sage' | 'neutral';

/** An icon on a soft square, used to mark cards and rows. */
export function IconTile({
  name,
  tone = 'neutral',
  size = 36,
}: {
  name: IconName;
  tone?: IconTileTone;
  size?: number;
}): React.JSX.Element {
  const palette = usePalette();
  const colors = {
    copper: { backgroundColor: palette.copperSoft, color: palette.copper },
    sage: { backgroundColor: palette.sageSoft, color: palette.sage },
    neutral: { backgroundColor: palette.surfaceElevated, color: palette.ink },
  }[tone];
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        width: size,
        height: size,
        borderRadius: size > 32 ? radii.md : radii.sm,
        ...colors,
      }}
    >
      <Icon name={name} size={Math.round(size / 2)} />
    </span>
  );
}
