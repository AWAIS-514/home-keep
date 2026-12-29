import React from 'react';
import { View } from 'react-native';

import type { ErrorCodeResult } from '@homekeep/shared';
import { AppText, usePalette } from '@homekeep/ui';

import { useDecoderWebChrome } from './components/web-chrome';
import { DecoderBreadcrumbs, DecoderEntryLinks, SampleNotice } from './decoder-parts.web';

export function DecoderBrandPage({
  entries,
}: {
  entries: readonly ErrorCodeResult[];
}): React.JSX.Element {
  const { PageHeader, createLayoutStyles } = useDecoderWebChrome();
  const layout = createLayoutStyles(usePalette());
  const brand = entries[0]?.brand ?? '';
  const categories = [...new Set(entries.map((e) => e.category))].sort();

  return (
    <View style={layout.section}>
      <DecoderBreadcrumbs trail={[{ label: 'Error Decoder', to: '/decoder' }]} current={brand} />
      <PageHeader
        eyebrow="Error decoder"
        title={`${brand} Error Codes`}
        description="Choose the code shown on your appliance."
      />
      {entries.some((e) => e.isSample) ? <SampleNotice /> : null}
      {categories.map((category) => (
        <View key={category} style={layout.card}>
          <AppText variant="titleMd" role="heading" aria-level={2}>
            {category}
          </AppText>
          <DecoderEntryLinks entries={entries.filter((e) => e.category === category)} />
        </View>
      ))}
    </View>
  );
}
