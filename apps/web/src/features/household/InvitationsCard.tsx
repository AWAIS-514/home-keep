import React, { useState } from 'react';
import { View } from 'react-native';

import {
  formatShortDate,
  INVITATION_DAYS,
  isInvitationExpired,
  useHomeKeepDataStore,
} from '@homekeep/shared';
import { AppButton, AppCard, AppText, usePalette } from '@homekeep/ui';

import { ChoicePills, FormError, SelectField, TextField } from '../../components';
import { showToast } from '../../core/feedback';
import { services, useServiceAction } from '../../core/services';
import { createWebLayoutStyles } from '../../styles/layout.styles';
import { buildInvitationLink, ROLE_LABELS } from './householdOptions';

type InviteBy = 'email' | 'link';
type InviteRole = 'admin' | 'member';

const INVITE_ROLES: readonly { value: InviteRole; label: string }[] = [
  { value: 'member', label: ROLE_LABELS.member },
  { value: 'admin', label: ROLE_LABELS.admin },
];

/** Only for the owner: whoever has a link can join. */
export function InvitationsCard(): React.JSX.Element {
  const layout = createWebLayoutStyles(usePalette());
  const invitations = useHomeKeepDataStore((s) => s.invitations);
  const { run, errorMsg, setErrorMsg, isPending } = useServiceAction();
  const [inviteBy, setInviteBy] = useState<InviteBy>('email');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<InviteRole>('member');

  const handleInvite = async () => {
    const created = await run(() =>
      services.household.invite({ role, email: inviteBy === 'email' ? email : undefined }),
    );
    if (!created) return;
    setEmail('');
    showToast('Invitation created. Copy its link and send it.');
  };

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(buildInvitationLink(code));
      showToast('Link copied.');
    } catch {
      showToast('The link could not be copied. Select it and copy it yourself.');
    }
  };

  const handleCancel = async (code: string) => {
    const cancelled = await run(() => services.household.cancelInvitation(code));
    if (cancelled) showToast('Invitation withdrawn.');
  };

  return (
    <AppCard style={layout.formCard}>
      <AppText variant="titleSm">Invite someone</AppText>
      <ChoicePills
        label="How to invite"
        options={[
          { value: 'email', label: 'For one email address' },
          { value: 'link', label: 'Link for anyone' },
        ]}
        value={inviteBy}
        onChange={(value) => {
          setInviteBy(value as InviteBy);
          setErrorMsg('');
        }}
      />
      <AppText variant="caption" tone="muted">
        Preview version: no email is sent, so copy the link and send it yourself. It works once,
        within {INVITATION_DAYS} days, and only in this browser.
      </AppText>
      <div className="hk-form">
        {inviteBy === 'email' ? (
          <TextField
            label="Email address"
            type="email"
            required
            value={email}
            onChange={setEmail}
          />
        ) : null}
        <SelectField
          label="Role"
          options={INVITE_ROLES}
          value={role}
          onChange={(value) => setRole(value as InviteRole)}
        />
      </div>
      <FormError message={errorMsg} />
      <AppButton
        label="Create Invitation"
        loading={isPending}
        style={layout.startBtn}
        onPress={handleInvite}
      />
      {invitations.map((invitation) => {
        const name = invitation.email ?? 'Anyone with the link';
        return (
          <View key={invitation.code} style={[layout.card, layout.listRow, layout.listDivider]}>
            <View style={layout.compactGap}>
              <AppText variant="bodyStrong">{name}</AppText>
              <AppText variant="caption" tone="muted">
                {ROLE_LABELS[invitation.role]} •{' '}
                {isInvitationExpired(invitation)
                  ? 'Expired'
                  : `Works until ${formatShortDate(invitation.expiresOn)}`}
              </AppText>
              <AppText variant="caption" style={{ wordBreak: 'break-all' } as object}>
                {buildInvitationLink(invitation.code)}
              </AppText>
            </View>
            <View style={layout.linkRow}>
              <AppButton
                size="sm"
                label="Copy Link"
                accessibilityLabel={`Copy the link for ${name}`}
                variant="secondary"
                onPress={() => handleCopy(invitation.code)}
              />
              <AppButton
                size="sm"
                label="Withdraw"
                accessibilityLabel={`Withdraw the invitation for ${name}`}
                variant="ghost"
                onPress={() => handleCancel(invitation.code)}
              />
            </View>
          </View>
        );
      })}
    </AppCard>
  );
}
