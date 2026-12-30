import React from 'react';
import { View } from 'react-native';

import { getAuthCopy } from '@homekeep/features';
import { AppButton, AppCard, AppText, SegmentedToggle, usePalette } from '@homekeep/ui';

import { TextField } from '../../components';
import { BrandMark } from '../../components/web-sidebar/BrandMark';
import { useNavigation } from '../../core/navigation';
import { createWebAuthStyles } from './auth.styles';
import type { AuthViewProps } from './auth.types';
import { TextLink } from './TextLink';
import { useAuthView } from './useAuthView';

const showDemoAuth =
  (import.meta as { env?: Record<string, string | undefined> }).env?.MODE === 'test';

export function AuthView({ notice, initialMode }: AuthViewProps): React.JSX.Element {
  const palette = usePalette();
  const styles = createWebAuthStyles(palette);
  const { navigate } = useNavigation();
  const vm = useAuthView(initialMode);
  const copy = getAuthCopy(vm.mode);

  return (
    <View style={styles.wrapper}>
      <View style={styles.brandHeader}>
        <View style={styles.brandBadge}>
          <BrandMark size={28} />
        </View>
        <AppText variant="titleLg" style={styles.centered}>
          HomeKeep
        </AppText>
        <AppText variant="body" tone="muted" style={styles.centered}>
          Receipts, warranties, appliance care, and error decoding in one place.
        </AppText>
      </View>

      {vm.mode === 'signin' || vm.mode === 'signup' ? (
        <SegmentedToggle<'signin' | 'signup'>
          value={vm.mode}
          onChange={vm.switchMode}
          options={[
            { value: 'signin', label: 'Sign In' },
            { value: 'signup', label: 'Sign Up' },
          ]}
        />
      ) : null}

      <AppCard style={styles.card}>
        <form
          noValidate
          style={styles.form}
          onSubmit={(event) => {
            event.preventDefault();
            void vm.handleSubmit();
          }}
        >
          <AppText variant="titleMd" role="heading" aria-level={1}>
            {copy.title}
          </AppText>

          {notice ? (
            <AppText variant="caption" tone="muted">
              {notice}
            </AppText>
          ) : null}

          {vm.errorMsg ? (
            <View style={styles.errorBanner}>
              <AppText variant="bodyStrong" tone="danger" accessibilityRole="alert">
                {vm.errorMsg}
              </AppText>
            </View>
          ) : null}

          {vm.successMsg ? (
            <View style={styles.successBanner}>
              <AppText variant="caption" tone="sage">
                {vm.successMsg}
              </AppText>
            </View>
          ) : null}

          {vm.mode === 'signup' ? (
            <TextField
              label="Full name"
              autoComplete="name"
              value={vm.name}
              onChange={vm.setName}
            />
          ) : null}
          <TextField
            label="Email address"
            type="email"
            autoComplete="email"
            value={vm.email}
            onChange={vm.setEmail}
          />
          {vm.mode === 'verify' ? (
            <TextField
              label="Verification code"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              hint="Enter the 6-digit code sent to your email"
              value={vm.verifyCode}
              onChange={vm.setVerifyCode}
            />
          ) : null}
          {vm.mode === 'reset' ? (
            <TextField
              label="Reset code"
              inputMode="numeric"
              autoComplete="one-time-code"
              value={vm.resetCode}
              onChange={vm.setResetCode}
            />
          ) : null}
          {vm.mode !== 'forgot' && vm.mode !== 'verify' ? (
            <TextField
              label={vm.mode === 'reset' ? 'New password' : 'Password'}
              type="password"
              hint={vm.mode === 'signin' ? undefined : 'At least 8 characters'}
              autoComplete={vm.mode === 'signin' ? 'current-password' : 'new-password'}
              value={vm.password}
              onChange={vm.setPassword}
            />
          ) : null}
          {showDemoAuth && vm.mode === 'signin' ? (
            <View style={styles.forgotRow}>
              <TextLink label="Forgot password?" onPress={() => vm.switchMode('forgot')} />
            </View>
          ) : null}
          {vm.mode === 'signup' || vm.mode === 'reset' ? (
            <TextField
              label="Confirm password"
              type="password"
              autoComplete="new-password"
              value={vm.confirmPassword}
              onChange={vm.setConfirmPassword}
            />
          ) : null}

          <AppButton
            label={copy.ctaLabel}
            variant="obsidian"
            loading={vm.isPending}
            onPress={vm.handleSubmit}
          />
          <button type="submit" hidden />
        </form>

        {showDemoAuth && vm.mode === 'signin' ? (
          <>
            <AppButton
              label="Explore With Demo Data"
              variant="secondary"
              disabled={vm.isPending}
              onPress={() => vm.handleDemoSignIn()}
            />
            <AppButton
              label="Demo as administrator"
              variant="secondary"
              disabled={vm.isPending}
              onPress={() => vm.handleDemoSignIn('admin')}
            />
            <AppButton
              label="Demo as member"
              variant="secondary"
              disabled={vm.isPending}
              onPress={() => vm.handleDemoSignIn('member')}
            />
          </>
        ) : null}

        <View style={styles.linksRow}>
          {vm.mode !== 'signin' ? (
            <TextLink label="Back to Sign In" onPress={() => vm.switchMode('signin')} />
          ) : (
            <View />
          )}
          {vm.mode === 'forgot' ? (
            <TextLink label="I already have a code" onPress={() => vm.switchMode('reset')} />
          ) : vm.mode === 'verify' ? (
            <TextLink label="Resend code" onPress={() => void vm.handleResendVerification()} />
          ) : (
            <TextLink label="Public Error Decoder →" onPress={() => navigate('/decoder')} />
          )}
        </View>
      </AppCard>
    </View>
  );
}
