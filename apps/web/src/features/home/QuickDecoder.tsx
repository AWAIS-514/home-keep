import React, { useState } from 'react';
import { View } from 'react-native';

import { isSameCode, useHomeKeepDataStore } from '@homekeep/shared';
import { AppButton, AppCard, AppText, usePalette } from '@homekeep/ui';

import { WebLink } from '../../components';
import { useNavigation } from '../../core/navigation';
import { buildDecoderPath } from '../../routes.config';
import { createWebLayoutStyles } from '../../styles/layout.styles';
import { createHomeViewStyles } from './home.styles';

const EXAMPLES_COUNT = 4;

/** Goes straight to a code when only one brand uses it; otherwise the decoder lists the matches. */
export function QuickDecoder(): React.JSX.Element {
  const palette = usePalette();
  const layout = createWebLayoutStyles(palette);
  const styles = createHomeViewStyles(palette);
  const { navigate } = useNavigation();
  const errorCodes = useHomeKeepDataStore((s) => s.errorCodes);
  const [code, setCode] = useState('');

  const handleSubmit = () => {
    const wanted = code.trim();
    const [match, ...others] = errorCodes.filter((entry) => isSameCode(entry.code, wanted));
    if (match && others.length === 0) return navigate(buildDecoderPath(match.brand, match.code));
    navigate(wanted ? `/decoder?q=${encodeURIComponent(wanted)}` : '/decoder');
  };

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
      <form
        style={styles.decoderForm}
        onSubmit={(event) => {
          event.preventDefault();
          handleSubmit();
        }}
      >
        <input
          aria-label="Error code"
          placeholder="For example 4C"
          value={code}
          style={styles.decoderInput}
          onChange={(event) => setCode(event.target.value)}
        />
        <AppButton label="Decode" onPress={handleSubmit} />
      </form>
      <View style={layout.linkRow}>
        {errorCodes.slice(0, EXAMPLES_COUNT).map((entry) => (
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
