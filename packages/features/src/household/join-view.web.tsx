import React from 'react';
import { View } from 'react-native';

import { AppButton, AppCard, AppText, usePalette } from '@homekeep/ui';

import { ROLE_LABELS } from './household-options';
import { useHouseholdWebChrome } from './components/web-chrome';
import { useJoinView } from './use-join-view';

export function JoinView({ code = '' }: { code?: string }): React.JSX.Element {
  const { FormError, NotFoundView, PageHeader, PageLoading, createLayoutStyles } =
    useHouseholdWebChrome();
  const layout = createLayoutStyles(usePalette());
  const vm = useJoinView(code);

  if (vm.problem) {
    return (
      <NotFoundView
        title="You cannot join with this link"
        message={vm.problem}
        actionLabel="Go to Your Household"
        actionPath="/household"
      />
    );
  }
  if (!vm.preview) return <PageLoading />;

  return (
    <View style={layout.section}>
      <PageHeader
        title={`Join ${vm.preview.householdName}`}
        description={`${vm.preview.invitedBy} invited you`}
      />
      <AppCard style={layout.formCard}>
        <AppText variant="body">
          You will join as {ROLE_LABELS[vm.preview.role].toLowerCase()} with the account {vm.email}.
        </AppText>
        <AppText variant="body" tone="muted">
          The people in it will see your name, your email address and what you add there, unless you
          mark a record as only yours. Your present household stays as it is.
        </AppText>
        <FormError message={vm.errorMsg} />
        <View style={layout.linkRow}>
          <AppButton label="Join Household" loading={vm.isPending} onPress={vm.handleJoin} />
          <AppButton
            label="Not Now"
            variant="secondary"
            onPress={() => vm.navigate('/household', { replace: true })}
          />
        </View>
      </AppCard>
    </View>
  );
}
