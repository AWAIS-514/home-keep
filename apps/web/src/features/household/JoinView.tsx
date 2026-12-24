import React, { useEffect, useState } from 'react';
import { View } from 'react-native';

import { getServiceErrorMessage, type InvitationPreview, useAuthStore } from '@homekeep/shared';
import { AppButton, AppCard, AppText, usePalette } from '@homekeep/ui';

import { FormError, PageHeader, PageLoading } from '../../components';
import { showToast } from '../../core/feedback';
import { useNavigation } from '../../core/navigation';
import { services, useServiceAction } from '../../core/services';
import { createWebLayoutStyles } from '../../styles/layout.styles';
import { NotFoundView } from '../not-found';
import { ROLE_LABELS } from './householdOptions';

export function JoinView({ code = '' }: { code?: string }): React.JSX.Element {
  const layout = createWebLayoutStyles(usePalette());
  const { navigate } = useNavigation();
  const email = useAuthStore((s) => s.user?.email);
  const { run, errorMsg, isPending } = useServiceAction();
  const [preview, setPreview] = useState<InvitationPreview | null>(null);
  const [problem, setProblem] = useState('');

  useEffect(() => {
    let isActive = true;
    setPreview(null);
    setProblem('');
    services.household.getInvitation(code).then(
      (found) => isActive && setPreview(found),
      (error: unknown) => isActive && setProblem(getServiceErrorMessage(error)),
    );
    return () => {
      isActive = false;
    };
  }, [code, email]);

  if (problem) {
    return (
      <NotFoundView
        title="You cannot join with this link"
        message={problem}
        actionLabel="Go to Your Household"
        actionPath="/household"
      />
    );
  }
  if (!preview) return <PageLoading />;

  const handleJoin = async () => {
    const joined = await run(() => services.household.join(code));
    if (!joined) return;
    showToast(`You joined ${preview.householdName}.`);
    navigate('/household', { replace: true });
  };

  return (
    <View style={layout.section}>
      <PageHeader
        title={`Join ${preview.householdName}`}
        description={`${preview.invitedBy} invited you`}
      />
      <AppCard style={layout.formCard}>
        <AppText variant="body">
          You will join as {ROLE_LABELS[preview.role].toLowerCase()} with the account {email}.
        </AppText>
        <AppText variant="body" tone="muted">
          The people in it will see your name, your email address and what you add there, unless you
          mark a record as only yours. Your present household stays as it is.
        </AppText>
        <FormError message={errorMsg} />
        <View style={layout.linkRow}>
          <AppButton label="Join Household" loading={isPending} onPress={handleJoin} />
          <AppButton
            label="Not Now"
            variant="secondary"
            onPress={() => navigate('/household', { replace: true })}
          />
        </View>
      </AppCard>
    </View>
  );
}
