import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton, AppCard, AppText, usePalette } from '@homekeep/ui';

import { PasswordInput } from '../../components';
import { createScreenStyles } from '../../styles/screen.styles';
import type { ChangePasswordScreenProps } from './settings.types';
import { useChangePasswordFlow } from './useChangePasswordFlow';

export function ChangePasswordScreen({ navigation }: ChangePasswordScreenProps): React.JSX.Element {
  const palette = usePalette();
  const styles = createScreenStyles(palette);
  const vm = useChangePasswordFlow(() => navigation.goBack());

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <AppCard style={styles.card}>
            <AppText variant="bodyStrong">Update Password</AppText>
            <AppText variant="caption" tone="muted">
              Choose a strong password of at least 8 characters.
            </AppText>

            {vm.displayError ? (
              <AppText variant="caption" tone="danger">
                {vm.displayError}
              </AppText>
            ) : null}

            <AppText variant="caption" tone="muted">
              Current Password
            </AppText>
            <PasswordInput
              value={vm.currentPassword}
              onChangeText={vm.setCurrentPassword}
              inputStyle={styles.input}
            />

            <AppText variant="caption" tone="muted">
              New Password
            </AppText>
            <PasswordInput
              value={vm.newPassword}
              onChangeText={vm.setNewPassword}
              placeholder="At least 8 characters"
              inputStyle={styles.input}
            />

            <AppText variant="caption" tone="muted">
              Confirm New Password
            </AppText>
            <PasswordInput
              value={vm.confirmPassword}
              onChangeText={vm.setConfirmPassword}
              placeholder="Repeat new password"
              inputStyle={styles.input}
            />

            <AppButton
              label="Change Password"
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
