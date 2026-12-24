import React from 'react';
import { View } from 'react-native';

import { AppButton, AppCard, AppText, usePalette } from '@homekeep/ui';

import { useNavigation } from '../../core/navigation';
import { createWebLayoutStyles } from '../../styles/layout.styles';

const HIGHLIGHTS = [
  {
    title: 'Proof of purchase',
    body: 'Keep each purchase, its order details and the appliance it belongs to together.',
  },
  {
    title: 'Two separate deadlines',
    body: 'Track the shop’s return window and the warranty separately, so neither slips by.',
  },
  {
    title: 'Repair and care history',
    body: 'See what was fixed, what it cost and which maintenance is due next.',
  },
] as const;

export function LandingView(): React.JSX.Element {
  const palette = usePalette();
  const { navigate } = useNavigation();
  const layout = createWebLayoutStyles(palette);

  return (
    <View style={layout.section}>
      <AppCard variant="obsidian" style={layout.section}>
        <AppText variant="titleLg" tone="inverse" role="heading" aria-level={1}>
          Receipts, warranties and appliance history in one place
        </AppText>
        <AppText variant="body" tone="inverseMuted">
          Create an account to keep your household records, or look up an error code without one.
        </AppText>
        <View style={layout.linkRow}>
          <AppButton
            label="Sign In or Sign Up"

            onPress={() => navigate('/auth')}
          />
          <AppButton
            label="Look Up an Error Code"
            variant="secondary"

            onPress={() => navigate('/decoder')}
          />
        </View>
      </AppCard>

      <View style={layout.grid}>
        {HIGHLIGHTS.map((item) => (
          <AppCard key={item.title} style={layout.gridCard}>
            <AppText variant="titleSm">{item.title}</AppText>
            <AppText variant="body" tone="muted">
              {item.body}
            </AppText>
          </AppCard>
        ))}
      </View>
    </View>
  );
}
