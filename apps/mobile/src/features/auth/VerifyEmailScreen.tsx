import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton, AppCard, AppText, usePalette } from '@homekeep/ui';

import { BrandMark } from '../../components';
import type { VerifyEmailScreenProps } from './auth.types';
import { createSplashAuthStyles } from './splash-auth.styles';
import { useVerifyEmailFlow } from './useVerifyEmailFlow';

export function VerifyEmailScreen({ navigation, route }: VerifyEmailScreenProps): React.JSX.Element {
  const palette = usePalette();
  const styles = createSplashAuthStyles(palette);
  const vm = useVerifyEmailFlow({
    initialEmail: route.params?.email,
    onVerified: () => navigation.replace('MainTabs'),
    onSignedOut: () => navigation.reset({ index: 0, routes: [{ name: 'SplashAuth' }] }),
  });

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
              Confirm your email
            </AppText>
            <AppText variant="body" tone="muted" style={styles.centered}>
              {vm.effectiveEmail
                ? `Enter the 6-digit verification code for ${vm.effectiveEmail}.`
                : 'Enter your email and the 6-digit verification code.'}
            </AppText>
          </View>

          <AppCard variant="default" style={styles.card}>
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

            {!vm.isSignedIn ? (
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
            ) : null}

            <View style={styles.field}>
              <AppText variant="caption" tone="muted">
                Verification Code
              </AppText>
              <TextInput
                value={vm.code}
                onChangeText={vm.setCode}
                keyboardType="number-pad"
                maxLength={6}
                placeholder="123456"
                placeholderTextColor={palette.muted}
                style={styles.input}
              />
            </View>

            <AppButton
              label="Confirm Email"
              variant="obsidian"
              loading={vm.isPending}
              onPress={vm.handleVerify}
            />
            <AppButton
              label="Send Again"
              variant="secondary"
              disabled={vm.isPending}
              onPress={vm.handleResend}
            />
            {vm.isSignedIn ? (
              <AppButton
                label="Sign Out"
                variant="ghost"
                disabled={vm.isPending}
                onPress={vm.handleSignOut}
              />
            ) : (
              <AppButton
                label="Back to Sign In"
                variant="ghost"
                disabled={vm.isPending}
                onPress={() => navigation.replace('SplashAuth')}
              />
            )}
          </AppCard>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
