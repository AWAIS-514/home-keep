import React from 'react';
import { View } from 'react-native';

import { formatShortDate, INVITATION_DAYS, isInvitationExpired } from '@homekeep/shared';
import { AppButton, AppCard, AppText, usePalette } from '@homekeep/ui';

import { buildInvitationLink, ROLE_LABELS } from './household-options';
import { useHouseholdWebChrome } from './components/web-chrome';
import { type InviteBy, type InviteRole, useInvitationsCard } from './hooks/use-invitations-card';

const INVITE_ROLES: readonly { value: InviteRole; label: string }[] = [
  { value: 'member', label: ROLE_LABELS.member },
  { value: 'admin', label: ROLE_LABELS.admin },
];

/** Only for the owner: whoever has a link can join. */
export function InvitationsCard(): React.JSX.Element {
  const { ChoicePills, FormError, SelectField, TextField, createLayoutStyles, invitationOrigin } =
    useHouseholdWebChrome();
  const layout = createLayoutStyles(usePalette());
  const vm = useInvitationsCard();

  return (
    <AppCard style={layout.formCard}>
      <AppText variant="titleSm">Invite someone</AppText>
      <ChoicePills
        label="How to invite"
        options={[
          { value: 'email', label: 'For one email address' },
          { value: 'link', label: 'Link for anyone' },
        ]}
        value={vm.inviteBy}
        onChange={(value: string) => {
          vm.setInviteBy(value as InviteBy);
          vm.setErrorMsg('');
        }}
      />
      <AppText variant="caption" tone="muted">
        Preview version: no email is sent, so copy the link and send it yourself. It works once,
        within {INVITATION_DAYS} days, and only in this browser.
      </AppText>
      <div className="hk-form">
        {vm.inviteBy === 'email' ? (
          <TextField
            label="Email address"
            type="email"
            required
            value={vm.email}
            onChange={vm.setEmail}
          />
        ) : null}
        <SelectField
          label="Role"
          options={INVITE_ROLES}
          value={vm.role}
          onChange={(value: string) => vm.setRole(value as InviteRole)}
        />
      </div>
      <FormError message={vm.errorMsg} />
      <AppButton
        label="Create Invitation"
        loading={vm.isPending}
        style={layout.startBtn}
        onPress={vm.handleInvite}
      />
      {vm.invitations.map((invitation) => {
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
                {buildInvitationLink(invitation.code, invitationOrigin)}
              </AppText>
            </View>
            <View style={layout.linkRow}>
              <AppButton
                size="sm"
                label="Copy Link"
                accessibilityLabel={`Copy the link for ${name}`}
                variant="secondary"
                onPress={() => vm.handleCopy(invitation.code)}
              />
              <AppButton
                size="sm"
                label="Withdraw"
                accessibilityLabel={`Withdraw the invitation for ${name}`}
                variant="ghost"
                onPress={() => vm.handleCancel(invitation.code)}
              />
            </View>
          </View>
        );
      })}
    </AppCard>
  );
}
