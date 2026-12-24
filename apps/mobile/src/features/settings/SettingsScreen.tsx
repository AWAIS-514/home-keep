import React from 'react';
import { Alert, ScrollView, Switch, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { AppButton, AppCard, AppText, StatusPill, usePalette } from '@homekeep/ui';

import type { RootStackParamList } from '../../navigation/types';
import { createScreenStyles } from '../../styles/screen.styles';
import { useSettings } from './useSettings';

type Props = NativeStackScreenProps<RootStackParamList, 'Settings'>;

export function SettingsScreen({ navigation }: Props): React.JSX.Element {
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
            onPress={() => Alert.alert('Export Requested', 'Your data export is being prepared.')}
          />
          <AppButton label="Sign Out" variant="secondary" onPress={vm.handleSignOut} />
          <AppButton label="Delete Account" variant="ghost" onPress={vm.handleDeleteAccount} />
        </AppCard>
      </ScrollView>
    </SafeAreaView>
  );
}
