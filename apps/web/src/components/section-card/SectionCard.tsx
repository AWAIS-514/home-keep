import React from 'react';
import { View } from 'react-native';

import { spacing } from '@homekeep/shared';
import { AppCard, AppText, usePalette } from '@homekeep/ui';

import { createWebLayoutStyles } from '../../styles/layout.styles';

/** A card with a titled bar. Its content runs to the edges, for tables and rows. */
export function SectionCard({
  title,
  description,
  action,
  children,
}: {
  title: string;
  description?: string;
  /** A link or control at the end of the title bar. */
  action?: React.ReactNode;
  children: React.ReactNode;
}): React.JSX.Element {
  const palette = usePalette();
  const layout = createWebLayoutStyles(palette);
  return (
    <AppCard padded={false} style={{ overflow: 'hidden' }}>
      <View
        style={[
          layout.rowBetween,
          {
            paddingHorizontal: spacing.xl,
            paddingVertical: spacing.lg,
            borderBottomWidth: 1,
            borderBottomColor: palette.border,
          },
        ]}
      >
        <View style={layout.compactGap}>
          <AppText variant="titleSm" role="heading" aria-level={2}>
            {title}
          </AppText>
          {description ? (
            <AppText variant="caption" tone="muted">
              {description}
            </AppText>
          ) : null}
        </View>
        {action}
      </View>
      {children}
    </AppCard>
  );
}
