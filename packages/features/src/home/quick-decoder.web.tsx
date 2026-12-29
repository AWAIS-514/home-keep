import React from 'react';
import { View } from 'react-native';

import { AppButton, AppCard, AppText, usePalette } from '@homekeep/ui';
import { buildDecoderPath } from '@homekeep/navigation';

import { useHomeWebChrome } from './components/web-chrome';
import { useQuickDecoder } from './hooks/use-quick-decoder';

const EXAMPLES_COUNT = 4;

/** Goes straight to a code when only one brand uses it; otherwise the decoder lists the matches. */
export function QuickDecoder(): React.JSX.Element {
  const { DecoderSearchForm, WebLink, createHomeViewStyles, createLayoutStyles } =
    useHomeWebChrome();
  const palette = usePalette();
  const layout = createLayoutStyles(palette);
  const styles = createHomeViewStyles(palette);
  const vm = useQuickDecoder();

  return (
    <AppCard variant="obsidian" style={layout.formCard}>
      <View style={layout.compactGap}>
        <AppText variant="titleSm" tone="inverse" role="heading" aria-level={2}>
          Error code decoder
        </AppText>
        <AppText variant="body" tone="inverseMuted">
          See what a code means, what is safe to check and when to call a technician.
        </AppText>
      </View>
      <DecoderSearchForm
        value={vm.code}
        onChange={vm.setCode}
        onSubmit={vm.handleSubmit}
        formStyle={styles.decoderForm}
        inputStyle={styles.decoderInput}
      />
      <View style={layout.linkRow}>
        {vm.errorCodes.slice(0, EXAMPLES_COUNT).map((entry) => (
          <WebLink
            key={entry.id}
            to={buildDecoderPath(entry.brand, entry.code)}
            style={styles.decoderExample}
          >
            <AppText variant="mono" tone="inverse">
              {entry.brand} {entry.code}
            </AppText>
          </WebLink>
        ))}
      </View>
    </AppCard>
  );
}
