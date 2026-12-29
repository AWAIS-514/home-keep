import React from 'react';
import { View } from 'react-native';

import { getRegionLocale, radii, spacing } from '@homekeep/shared';
import { AppText, usePalette } from '@homekeep/ui';

export function DateTile({ date }: { date: string }): React.JSX.Element {
  const palette = usePalette();
  const month = new Date(`${date.slice(0, 10)}T00:00:00Z`).toLocaleDateString(getRegionLocale(), {
    month: 'short',
    timeZone: 'UTC',
  });
  return (
    <View
      aria-hidden
      style={{
        width: 44,
        flexShrink: 0,
        alignItems: 'center',
        paddingVertical: spacing.xs,
        borderRadius: radii.sm,
        backgroundColor: palette.surfaceElevated,
      }}
    >
      <AppText variant="eyebrow" tone="copper">
        {month}
      </AppText>
      <AppText variant="titleSm">{date.slice(8, 10)}</AppText>
    </View>
  );
}
