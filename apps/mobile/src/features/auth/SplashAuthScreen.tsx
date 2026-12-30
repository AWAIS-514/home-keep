import React from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getAuthCopy } from '@homekeep/features/auth';
import { AppButton, AppCard, AppText, usePalette } from '@homekeep/ui';

import { BrandMark, PasswordInput } from '../../components';

import type { SplashAuthScreenProps } from './auth.types';
import { createSplashAuthStyles } from './splash-auth.styles';
import { useAuthFlow } from './useAuthFlow';

export function SplashAuthScreen({ navigation }: SplashAuthScreenProps): React.JSX.Element {
  const palette = usePalette();
  const styles = createSplashAuthStyles(palette);
  const vm = useAuthFlow(() => navigation.replace('MainTabs'));
  const copy = getAuthCopy(vm.mode);

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.logoBox}>
            <BrandMark size={34} />
          </View>

          <View style={styles.headerBlock}>
            <AppText variant="titleLg" style={styles.centered}>
              HomeKeep
            </AppText>
            <AppText variant="body" tone="muted" style={styles.centered}>
              Receipts, warranties, appliance care, and error decoding in one place.
            </AppText>
          </View>

          <AppCard variant="default" style={styles.card}>
            <AppText variant="titleSm">{copy.title}</AppText>

            {vm.errorMsg ? (
              <View style={styles.feedbackBox}>
                <AppText variant="caption" tone="copper">
                  {vm.errorMsg}
                </AppText>
              </View>
            ) : null}

            {vm.successMsg ? (
              <View style={styles.successBox}>
                <AppText variant="caption" tone="sage">
                  {vm.successMsg}
                </AppText>
              </View>
            ) : null}

            {vm.mode === 'signup' ? (
              <View style={styles.field}>
                <AppText variant="caption" tone="muted">
                  Full Name
                </AppText>
                <TextInput
                  value={vm.name}
                  onChangeText={vm.setName}
                  placeholder="Amina Tariq"
                  placeholderTextColor={palette.muted}
                  style={styles.input}
                />
              </View>
            ) : null}

            <View style={styles.field}>
              <AppText variant="caption" tone="muted">
                Email Address
              </AppText>
              <TextInput
                value={vm.email}
                onChangeText={vm.setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                placeholder="you@example.com"
                placeholderTextColor={palette.muted}
                style={styles.input}
              />
            </View>

            {vm.mode === 'verify' ? (
              <View style={styles.field}>
                <AppText variant="caption" tone="muted">
                  Verification Code (6 digits)
                </AppText>
                <TextInput
                  value={vm.verifyCode}
                  onChangeText={vm.setVerifyCode}
                  keyboardType="number-pad"
                  maxLength={6}
                  placeholder="6-digit code"
                  placeholderTextColor={palette.muted}
                  style={styles.input}
                />
              </View>
            ) : null}

            {vm.mode === 'reset' ? (
              <View style={styles.field}>
                <AppText variant="caption" tone="muted">
                  Verification Code (6 digits)
                </AppText>
                <TextInput
                  value={vm.resetCode}
                  onChangeText={vm.setResetCode}
                  keyboardType="number-pad"
                  maxLength={6}
                  placeholder="6-digit code"
                  placeholderTextColor={palette.muted}
                  style={styles.input}
                />
              </View>
            ) : null}

            {vm.mode !== 'forgot' && vm.mode !== 'verify' ? (
              <View style={styles.field}>
                <AppText variant="caption" tone="muted">
                  {vm.mode === 'reset' ? 'New Password' : 'Password'}
                </AppText>
                <PasswordInput
                  value={vm.password}
                  onChangeText={vm.setPassword}
                  inputStyle={styles.input}
                />
              </View>
            ) : null}

            {vm.mode === 'signin' ? (
              <View style={styles.forgotRow}>
                <Pressable onPress={() => vm.switchMode('forgot')} hitSlop={8}>
                  <AppText variant="caption" tone="copper">
                    Forgot password?
                  </AppText>
                </Pressable>
              </View>
            ) : null}

            {vm.mode === 'signup' || vm.mode === 'reset' ? (
              <View style={styles.field}>
                <AppText variant="caption" tone="muted">
                  Confirm Password
                </AppText>
                <PasswordInput
                  value={vm.confirmPassword}
                  onChangeText={vm.setConfirmPassword}
                  inputStyle={styles.input}
                />
              </View>
            ) : null}

            <AppButton label={copy.ctaLabel} variant="obsidian" onPress={vm.handleSubmit} />

            {vm.mode === 'signin' ? (
              <View style={styles.switchRow}>
                <AppText variant="caption" tone="muted">
                  Don&apos;t have an account?
                </AppText>
                <Pressable onPress={() => vm.switchMode('signup')} hitSlop={8}>
                  <AppText variant="caption" tone="copper">
                    Sign Up
                  </AppText>
                </Pressable>
              </View>
            ) : vm.mode === 'signup' ? (
              <View style={styles.switchRow}>
                <AppText variant="caption" tone="muted">
                  Already have an account?
                </AppText>
                <Pressable onPress={() => vm.switchMode('signin')} hitSlop={8}>
                  <AppText variant="caption" tone="copper">
                    Sign In
                  </AppText>
                </Pressable>
              </View>
            ) : vm.mode === 'verify' ? (
              <View style={styles.linksRow}>
                <Pressable onPress={() => void vm.handleResendVerification()} hitSlop={8}>
                  <AppText variant="caption" tone="copper">
                    Resend code
                  </AppText>
                </Pressable>
                <Pressable onPress={() => vm.switchMode('signin')} hitSlop={8}>
                  <AppText variant="caption" tone="muted">
                    Back to Sign In
                  </AppText>
                </Pressable>
              </View>
            ) : (
              <View style={styles.switchRow}>
                <Pressable onPress={() => vm.switchMode('signin')} hitSlop={8}>
                  <AppText variant="caption" tone="copper">
                    Back to Sign In
                  </AppText>
                </Pressable>
              </View>
            )}
          </AppCard>

          <AppButton
            label="Continue to Public Error Decoder"
            variant="secondary"
            onPress={() => navigation.replace('MainTabs')}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
