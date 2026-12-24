import React from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton, AppCard, AppText, usePalette } from '@homekeep/ui';

import { BrandMark } from '../../components';

import type { SplashAuthScreenProps } from './auth.types';
import { createSplashAuthStyles } from './splash-auth.styles';
import { useAuthFlow } from './useAuthFlow';

const TITLES = {
  signin: 'Sign in to HomeKeep',
  signup: 'Create your account',
  forgot: 'Forgot password',
  reset: 'Reset your password',
} as const;

const CTA_LABELS = {
  signin: 'Sign In',
  signup: 'Create Account',
  forgot: 'Send Reset Code',
  reset: 'Update Password',
} as const;

export function SplashAuthScreen({ navigation }: SplashAuthScreenProps): React.JSX.Element {
  const palette = usePalette();
  const styles = createSplashAuthStyles(palette);
  const vm = useAuthFlow(() => navigation.replace('MainTabs'));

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
            <AppText variant="titleSm">{TITLES[vm.mode]}</AppText>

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

            {vm.mode === 'reset' ? (
              <View style={styles.field}>
                <AppText variant="caption" tone="muted">
                  Verification Code (demo: 123456)
                </AppText>
                <TextInput
                  value={vm.resetCode}
                  onChangeText={vm.setResetCode}
                  keyboardType="number-pad"
                  placeholder="123456"
                  placeholderTextColor={palette.muted}
                  style={styles.input}
                />
              </View>
            ) : null}

            {vm.mode !== 'forgot' ? (
              <View style={styles.field}>
                <AppText variant="caption" tone="muted">
                  {vm.mode === 'reset' ? 'New Password' : 'Password'}
                </AppText>
                <TextInput
                  value={vm.password}
                  onChangeText={vm.setPassword}
                  secureTextEntry
                  placeholder="••••••••"
                  placeholderTextColor={palette.muted}
                  style={styles.input}
                />
              </View>
            ) : null}

            {vm.mode === 'signup' || vm.mode === 'reset' ? (
              <View style={styles.field}>
                <AppText variant="caption" tone="muted">
                  Confirm Password
                </AppText>
                <TextInput
                  value={vm.confirmPassword}
                  onChangeText={vm.setConfirmPassword}
                  secureTextEntry
                  placeholder="••••••••"
                  placeholderTextColor={palette.muted}
                  style={styles.input}
                />
              </View>
            ) : null}

            <AppButton label={CTA_LABELS[vm.mode]} variant="obsidian" onPress={vm.handleSubmit} />

            <View style={styles.linksRow}>
              {vm.mode === 'signin' ? (
                <>
                  <Pressable onPress={() => vm.switchMode('forgot')}>
                    <AppText variant="caption" tone="copper">
                      Forgot password?
                    </AppText>
                  </Pressable>
                  <Pressable onPress={() => vm.switchMode('signup')}>
                    <AppText variant="caption" tone="muted">
                      Create an account
                    </AppText>
                  </Pressable>
                </>
              ) : (
                <Pressable onPress={() => vm.switchMode('signin')}>
                  <AppText variant="caption" tone="copper">
                    Back to Sign In
                  </AppText>
                </Pressable>
              )}
            </View>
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
