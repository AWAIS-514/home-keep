import React from 'react';
import { View } from 'react-native';

import { AppText, usePalette } from '@homekeep/ui';

import { createWebLayoutStyles } from '../../styles/layout.styles';
import { WebLink } from '../web-link';

export function PageHeader({
  eyebrow,
  title,
  description,
  back,
  children,
}: {
  /** Small label above the title that names the part of the app. */
  eyebrow?: string;
  title: string;
  description?: string;
  back?: { to: string; label: string };
  /** Page actions, shown at the end of the title row. */
  children?: React.ReactNode;
}): React.JSX.Element {
  const layout = createWebLayoutStyles(usePalette());
  return (
    <View style={layout.compactGap}>
      {back ? (
        <WebLink to={back.to} style={{ alignSelf: 'flex-start', padding: '4px 0' }}>
          <AppText variant="bodyStrong" tone="copper">
            ‹ {back.label}
          </AppText>
        </WebLink>
      ) : null}
      <View style={layout.rowBetween}>
        <View style={layout.compactGap}>
          {eyebrow ? (
            <AppText variant="eyebrow" tone="muted">
              {eyebrow}
            </AppText>
          ) : null}
          <AppText variant="titleLg" role="heading" aria-level={1}>
            {title}
          </AppText>
          {description ? (
            <AppText variant="body" tone="muted">
              {description}
            </AppText>
          ) : null}
        </View>
        {children ? <View style={layout.linkRow}>{children}</View> : null}
      </View>
    </View>
  );
}
