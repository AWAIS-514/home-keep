import React from 'react';
import { View } from 'react-native';

import { AppButton, AppCard, AppText, StatusPill, usePalette } from '@homekeep/ui';

import { ROLE_LABELS } from './household-options';
import { useHouseholdWebChrome } from './components/web-chrome';
import { useMyHouseholdsCard } from './hooks/use-my-households-card';

/** Every household this person is in, and the two ways to get another one. */
export function MyHouseholdsCard(): React.JSX.Element {
  const { FormError, TextField, createLayoutStyles } = useHouseholdWebChrome();
  const layout = createLayoutStyles(usePalette());
  const vm = useMyHouseholdsCard();

  return (
    <AppCard style={layout.formCard}>
      <AppText variant="titleSm">Your households</AppText>
      {vm.households.map((household) => (
        <View key={household.id} style={layout.rowBetween}>
          <View style={layout.compactGap}>
            <AppText variant="bodyStrong">{household.name}</AppText>
            <AppText variant="caption" tone="muted">
              {ROLE_LABELS[household.role]}
            </AppText>
          </View>
          {household.id === vm.householdId ? (
            <StatusPill label="Open now" tone="sage" />
          ) : (
            <AppButton
              size="sm"
              label="Open"
              accessibilityLabel={`Open ${household.name}`}
              variant="secondary"
              onPress={() => vm.handleOpen(household.id, household.name)}
            />
          )}
        </View>
      ))}
      <div className="hk-form">
        <View style={layout.card}>
          <TextField label="New household name" value={vm.name} onChange={vm.setName} />
          <AppButton
            label="Create Household"
            variant="secondary"
            loading={vm.isPending}
            style={layout.startBtn}
            onPress={vm.handleCreate}
          />
        </View>
        <View style={layout.card}>
          <TextField
            label="Invitation link"
            value={vm.invitation}
            onChange={vm.setInvitation}
          />
          <AppButton
            label="Join Household"
            variant="secondary"
            style={layout.startBtn}
            onPress={vm.handleJoin}
          />
        </View>
      </div>
      <FormError message={vm.errorMsg} />
    </AppCard>
  );
}
