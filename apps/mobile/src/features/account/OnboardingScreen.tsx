import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton, AppCard, AppText, SegmentedToggle, usePalette } from '@homekeep/ui';

import { createScreenStyles } from '../../styles/screen.styles';
import type { OnboardingScreenProps } from './account.types';
import { useOnboardingFlow } from './useOnboardingFlow';

export function OnboardingScreen({ navigation }: OnboardingScreenProps): React.JSX.Element {
  const palette = usePalette();
  const styles = createScreenStyles(palette);
  const vm = useOnboardingFlow(() => navigation.replace('MainTabs'));

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <AppText variant="titleLg">Welcome to HomeKeep</AppText>
          <AppText variant="body" tone="muted">
            Set up your profile, region, and first household to get started.
          </AppText>

          <AppCard style={styles.card}>
            {vm.displayError ? (
              <AppText variant="caption" tone="danger">
                {vm.displayError}
              </AppText>
            ) : null}

            <AppText variant="caption" tone="muted">
              Full Name
            </AppText>
            <TextInput
              value={vm.name}
              onChangeText={vm.setName}
              placeholder="Your name"
              placeholderTextColor={palette.muted}
              style={styles.input}
            />

            <AppText variant="caption" tone="muted">
              Household Name
            </AppText>
            <TextInput
              value={vm.householdName}
              onChangeText={vm.setHouseholdName}
              placeholder="My Home"
              placeholderTextColor={palette.muted}
              style={styles.input}
            />

            <View style={styles.formRow}>
              <View style={styles.flexOne}>
                <AppText variant="caption" tone="muted">
                  Country (ISO)
                </AppText>
                <TextInput
                  value={vm.country}
                  onChangeText={vm.setCountry}
                  autoCapitalize="characters"
                  maxLength={2}
                  placeholder="US"
                  placeholderTextColor={palette.muted}
                  style={styles.input}
                />
              </View>
              <View style={styles.flexOne}>
                <AppText variant="caption" tone="muted">
                  Currency (ISO)
                </AppText>
                <TextInput
                  value={vm.preferredCurrency}
                  onChangeText={vm.setPreferredCurrency}
                  autoCapitalize="characters"
                  maxLength={3}
                  placeholder="USD"
                  placeholderTextColor={palette.muted}
                  style={styles.input}
                />
              </View>
            </View>

            <AppText variant="caption" tone="muted">
              Time Zone
            </AppText>
            <TextInput
              value={vm.timeZone}
              onChangeText={vm.setTimeZone}
              placeholder="UTC"
              placeholderTextColor={palette.muted}
              style={styles.input}
            />

            <AppText variant="caption" tone="muted">
              Language
            </AppText>
            <SegmentedToggle<'en-US' | 'en-GB'>
              value={vm.language}
              onChange={vm.setLanguage}
              options={[
                { value: 'en-US', label: 'English (US)' },
                { value: 'en-GB', label: 'English (UK)' },
              ]}
            />

            <AppButton
              label="Continue"
              variant="obsidian"
              loading={vm.isPending}
              onPress={vm.handleSubmit}
            />
          </AppCard>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
