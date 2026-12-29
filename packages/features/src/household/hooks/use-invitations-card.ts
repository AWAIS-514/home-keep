import { useState } from 'react';

import { useHomeKeepDataStore } from '@homekeep/shared';

import { buildInvitationLink } from '../household-options';
import { useHouseholdWebChrome } from '../components/web-chrome';

export type InviteBy = 'email' | 'link';
export type InviteRole = 'admin' | 'member';

export function useInvitationsCard() {
  const { copyText, invitationOrigin, services, showToast, useServiceAction } =
    useHouseholdWebChrome();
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
      await copyText(buildInvitationLink(code, invitationOrigin));
      showToast('Link copied.');
    } catch {
      showToast('The link could not be copied. Select it and copy it yourself.');
    }
  };

  const handleCancel = async (code: string) => {
    const cancelled = await run(() => services.household.cancelInvitation(code));
    if (cancelled) showToast('Invitation withdrawn.');
  };

  return {
    invitations,
    inviteBy,
    setInviteBy,
    email,
    setEmail,
    role,
    setRole,
    errorMsg,
    setErrorMsg,
    isPending,
    handleInvite,
    handleCopy,
    handleCancel,
  };
}
