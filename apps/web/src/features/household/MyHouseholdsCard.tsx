import React, { useState } from 'react';
import { View } from 'react-native';

import { useHomeKeepDataStore } from '@homekeep/shared';
import { AppButton, AppCard, AppText, StatusPill, usePalette } from '@homekeep/ui';

import { FormError, TextField } from '../../components';
import { showToast } from '../../core/feedback';
import { useNavigation } from '../../core/navigation';
import { services, useServiceAction } from '../../core/services';
import { createWebLayoutStyles } from '../../styles/layout.styles';
import { readInvitationCode, ROLE_LABELS } from './householdOptions';

/** Every household this person is in, and the two ways to get another one. */
export function MyHouseholdsCard(): React.JSX.Element {
  const layout = createWebLayoutStyles(usePalette());
  const { navigate } = useNavigation();
  const { households, householdId } = useHomeKeepDataStore();
  const { run, errorMsg, setErrorMsg, isPending } = useServiceAction();
  const [name, setName] = useState('');
  const [invitation, setInvitation] = useState('');

  const handleOpen = async (id: string, label: string) => {
    const opened = await run(() => services.household.switchTo(id));
    if (opened) showToast(`${label} is open.`);
  };

  const handleCreate = async () => {
    const created = await run(() => services.household.create(name));
    if (!created) return;
    setName('');
    showToast('Household created.');
  };

  const handleJoin = () => {
    const code = readInvitationCode(invitation);
    if (!code) return setErrorMsg('Paste the invitation link first.');
    navigate(`/join/${encodeURIComponent(code)}`);
  };

  return (
    <AppCard style={layout.formCard}>
      <AppText variant="titleSm">Your households</AppText>
      {households.map((household) => (
        <View key={household.id} style={layout.rowBetween}>
          <View style={layout.compactGap}>
            <AppText variant="bodyStrong">{household.name}</AppText>
            <AppText variant="caption" tone="muted">
              {ROLE_LABELS[household.role]}
            </AppText>
          </View>
          {household.id === householdId ? (
            <StatusPill label="Open now" tone="sage" />
          ) : (
            <AppButton
              size="sm"
              label="Open"
              accessibilityLabel={`Open ${household.name}`}
              variant="secondary"
              onPress={() => handleOpen(household.id, household.name)}
            />
          )}
        </View>
      ))}
      <div className="hk-form">
        <View style={layout.card}>
          <TextField label="New household name" value={name} onChange={setName} />
          <AppButton
            label="Create Household"
            variant="secondary"
            loading={isPending}
            style={layout.startBtn}
            onPress={handleCreate}
          />
        </View>
        <View style={layout.card}>
          <TextField label="Invitation link" value={invitation} onChange={setInvitation} />
          <AppButton
            label="Join Household"
            variant="secondary"
            style={layout.startBtn}
            onPress={handleJoin}
          />
        </View>
      </div>
      <FormError message={errorMsg} />
    </AppCard>
  );
}
