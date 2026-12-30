import React from 'react';
import { ScrollView, Switch, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton, AppCard, AppText, SegmentedToggle, StatusPill, usePalette } from '@homekeep/ui';

import { FormBottomSheet, PasswordInput } from '../../components';
import { createScreenStyles } from '../../styles/screen.styles';
import type { SettingsScreenProps } from './settings.types';
import { useSettings } from './useSettings';

export function SettingsScreen({ navigation }: SettingsScreenProps): React.JSX.Element {
  const palette = usePalette();
  const styles = createScreenStyles(palette);
  const vm = useSettings(() => navigation.reset({ index: 0, routes: [{ name: 'SplashAuth' }] }));

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <AppCard style={styles.card}>
          <View style={styles.rowBetween}>
            <AppText variant="bodyStrong">Profile & Regional Settings</AppText>
            <StatusPill label="Verified" tone="sage" />
          </View>
          {vm.errorMsg ? (
            <AppText variant="caption" tone="danger">
              {vm.errorMsg}
            </AppText>
          ) : null}
          <TextInput
            value={vm.name}
            onChangeText={vm.setName}
            placeholder="Full name"
            placeholderTextColor={palette.muted}
            style={styles.input}
          />
          <View style={styles.formRow}>
            <TextInput
              value={vm.country}
              onChangeText={vm.setCountry}
              placeholder="Country"
              placeholderTextColor={palette.muted}
              style={[styles.input, styles.flexOne]}
            />
            <TextInput
              value={vm.currency}
              onChangeText={vm.setCurrency}
              placeholder="Currency"
              placeholderTextColor={palette.muted}
              style={[styles.input, styles.flexOne]}
            />
          </View>
          <TextInput
            value={vm.timeZone}
            onChangeText={vm.setTimeZone}
            placeholder="Time zone"
            placeholderTextColor={palette.muted}
            style={styles.input}
          />
          <SegmentedToggle<'en-US' | 'en-GB'>
            value={vm.language}
            onChange={vm.setLanguage}
            options={[
              { value: 'en-US', label: 'English (US)' },
              { value: 'en-GB', label: 'English (UK)' },
            ]}
          />
          <AppButton label="Save Profile" variant="obsidian" onPress={vm.handleSaveProfile} />
        </AppCard>

        <AppCard style={styles.card}>
          <AppText variant="bodyStrong">Appearance & Notifications</AppText>
          <View style={styles.rowBetween}>
            <View style={styles.info}>
              <AppText variant="body">Dark Appearance</AppText>
              <AppText variant="caption" tone="muted">
                Warm Alabaster or Dark Obsidian
              </AppText>
            </View>
            <Switch
              value={vm.isDarkTheme}
              onValueChange={vm.toggleTheme}
              trackColor={{ false: palette.border, true: palette.copper }}
              thumbColor={palette.white}
            />
          </View>

          <View style={styles.rowBetween}>
            <View style={styles.info}>
              <AppText variant="body">In-App Reminders</AppText>
              <AppText variant="caption" tone="muted">
                Show deadline alerts on Dashboard
              </AppText>
            </View>
            <Switch
              value={vm.user?.notifInApp ?? true}
              onValueChange={(val) => vm.updateProfile({ notifInApp: val })}
              trackColor={{ false: palette.border, true: palette.copper }}
              thumbColor={palette.white}
            />
          </View>

          <View style={styles.rowBetween}>
            <View style={styles.info}>
              <AppText variant="body">Email Notifications</AppText>
              <AppText variant="caption" tone="muted">
                Return windows & warranty alerts
              </AppText>
            </View>
            <Switch
              value={vm.user?.notifEmail ?? true}
              onValueChange={(val) => vm.updateProfile({ notifEmail: val })}
              trackColor={{ false: palette.border, true: palette.copper }}
              thumbColor={palette.white}
            />
          </View>
        </AppCard>

        <AppCard style={styles.card}>
          <AppText variant="bodyStrong">Account & Privacy Controls</AppText>
          <AppText variant="caption" tone="muted">
            Signed in as {vm.user?.email ?? 'Guest'}
          </AppText>
          <AppButton
            label="Request Account Data Export"
            variant="secondary"
            onPress={() => void vm.handleExportData()}
          />
          {!vm.isDemo ? (
            <AppButton
              label="Change Password"
              variant="secondary"
              onPress={() => navigation.navigate('ChangePassword')}
            />
          ) : null}
          <AppButton label="Sign Out" variant="secondary" onPress={vm.handleSignOut} />
          <AppButton
            label={vm.isDemo ? 'Reset Demo Data' : 'Delete Account'}
            variant="ghost"
            onPress={vm.openDeleteSheet}
          />
        </AppCard>
      </ScrollView>

      <FormBottomSheet
        sheetRef={vm.deleteSheetRef}
        title={vm.isDemo ? 'Reset demo data?' : 'Delete your account?'}
        onClose={vm.closeDeleteModal}
      >
        <AppText variant="body" tone="muted">
          {vm.isDemo
            ? 'All changes to the demo household will be reset and you will be signed out.'
            : `This permanently deletes ${vm.user?.email ?? 'your account'} and cannot be undone.`}
        </AppText>
        {!vm.isDemo ? (
          <PasswordInput
            value={vm.deletePassword}
            onChangeText={vm.setDeletePassword}
            placeholder="Confirm with your password"
            inputStyle={styles.input}
          />
        ) : null}
        {vm.deleteError ? (
          <AppText variant="caption" tone="danger">
            {vm.deleteError}
          </AppText>
        ) : null}
        <AppButton
          label={vm.isDemo ? 'Reset Now' : 'Delete for Good'}
          variant="obsidian"
          onPress={() => void vm.confirmDeleteFromSheet()}
        />
        <AppButton label="Cancel" variant="secondary" onPress={vm.closeDeleteSheet} />
      </FormBottomSheet>
    </SafeAreaView>
  );
}
