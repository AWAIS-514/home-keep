import React, { useState } from 'react';
import { View } from 'react-native';

import { useAuthStore, useHomeKeepDataStore } from '@homekeep/shared';
import { AppButton, AppCard, AppText, usePalette } from '@homekeep/ui';

import { RegionFields } from './region-fields.web';
import type { RegionValues } from './types/region.types';
import { useSettingsWebChrome } from './components/web-chrome';

const STEPS = ['Your region', 'Your household', 'Reminders'] as const;

export function OnboardingView(): React.JSX.Element {
  const { CheckboxField, FormError, PageHeader, TextField, createLayoutStyles, services, useServiceAction } =
    useSettingsWebChrome();
  const layout = createLayoutStyles(usePalette());
  const user = useAuthStore((s) => s.user);
  const savedHouseholdName = useHomeKeepDataStore((s) => s.householdName);
  const { run, errorMsg, setErrorMsg, isPending } = useServiceAction();

  const [step, setStep] = useState(0);
  const [region, setRegion] = useState<RegionValues>(() => ({
    country: '',
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
    preferredCurrency: user?.preferredCurrency ?? 'USD',
    language: user?.language ?? 'en-US',
  }));
  const [householdName, setHouseholdName] = useState(savedHouseholdName);
  const [notifInApp, setNotifInApp] = useState(true);
  const [notifEmail, setNotifEmail] = useState(true);
  const isLastStep = step === STEPS.length - 1;

  const goTo = (next: number) => {
    setErrorMsg('');
    setStep(next);
  };

  const handleNext = () => {
    if (step === 0 && !region.country) return setErrorMsg('Choose your country.');
    if (step === 1 && !householdName.trim()) return setErrorMsg('Name your household.');
    if (!isLastStep) return goTo(step + 1);
    void run(() =>
      services.auth.completeOnboarding({ ...region, notifInApp, notifEmail }, householdName),
    );
  };

  return (
    <View style={[layout.section, layout.narrow]}>
      <PageHeader
        title={`Welcome, ${user?.name ?? ''}`}
        description={`Step ${step + 1} of ${STEPS.length}: ${STEPS[step]}`}
      />
      <AppCard style={layout.formCard}>
        {step === 0 ? (
          <RegionFields
            values={region}
            onChange={(patch) => setRegion((current) => ({ ...current, ...patch }))}
          />
        ) : null}
        {step === 1 ? (
          <TextField
            label="Household name"
            required
            hint="You can invite other people later"
            maxLength={60}
            value={householdName}
            onChange={setHouseholdName}
          />
        ) : null}
        {step === 2 ? (
          <View style={layout.card}>
            <AppText variant="body">How should we remind you about deadlines?</AppText>
            <CheckboxField label="In HomeKeep" checked={notifInApp} onChange={setNotifInApp} />
            <CheckboxField
              label="By email (starts when email is connected)"
              checked={notifEmail}
              onChange={setNotifEmail}
            />
          </View>
        ) : null}
        <FormError message={errorMsg} />
        <View style={layout.linkRow}>
          {step > 0 ? (
            <AppButton label="Back" variant="secondary" onPress={() => goTo(step - 1)} />
          ) : null}
          <AppButton
            label={isLastStep ? 'Finish Setup' : 'Continue'}
            loading={isPending}
            onPress={handleNext}
          />
        </View>
      </AppCard>
    </View>
  );
}
