import React, { useState } from 'react';
import { View } from 'react-native';

import { useAuthStore } from '@homekeep/shared';
import { AppButton, AppCard, AppText, usePalette } from '@homekeep/ui';

import { FormError, PageHeader, TextField } from '../../components';
import { showToast } from '../../core/feedback';
import { services, useServiceAction } from '../../core/services';
import { createWebLayoutStyles } from '../../styles/layout.styles';

export function VerifyEmailView(): React.JSX.Element {
  const layout = createWebLayoutStyles(usePalette());
  const email = useAuthStore((s) => s.user?.email);
  const { run, errorMsg, isPending } = useServiceAction();
  const [code, setCode] = useState('');

  return (
    <View style={[layout.section, layout.narrow]}>
      <PageHeader title="Confirm your email" />
      <AppCard style={layout.formCard}>
        <AppText variant="body">Enter the 6-digit code for {email}.</AppText>
        <AppText variant="caption" tone="muted">
          Preview version: no email is sent. Use the code 123456.
        </AppText>
        <TextField
          label="Verification code"
          required
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          value={code}
          onChange={setCode}
        />
        <FormError message={errorMsg} />
        <View style={layout.linkRow}>
          <AppButton
            label="Confirm Email"
            loading={isPending}
            onPress={() => run(() => services.auth.verifyEmail(code))}
          />
          <AppButton
            label="Send Again"
            variant="secondary"
            onPress={() => run(async () => showToast(await services.auth.resendVerification()))}
          />
          <AppButton
            label="Sign Out"
            variant="ghost"
            onPress={() => run(() => services.auth.signOut())}
          />
        </View>
      </AppCard>
    </View>
  );
}
