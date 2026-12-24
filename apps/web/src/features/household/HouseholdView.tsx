import React, { useState } from 'react';
import { View } from 'react-native';

import { useHomeKeepDataStore } from '@homekeep/shared';
import { AppButton, AppCard, AppText, usePalette } from '@homekeep/ui';

import { DetailList, Dialog, FormError, PageHeader, TextField } from '../../components';
import { showToast } from '../../core/feedback';
import { services, useServiceAction } from '../../core/services';
import { createWebLayoutStyles } from '../../styles/layout.styles';
import { useHouseholdAccess } from '../sharing';
import { ROLE_LABELS } from './householdOptions';
import { InvitationsCard } from './InvitationsCard';
import { LeaveCard } from './LeaveCard';
import { MemberTable } from './MemberTable';
import { MyHouseholdsCard } from './MyHouseholdsCard';

export function HouseholdView(): React.JSX.Element {
  const layout = createWebLayoutStyles(usePalette());
  const { householdId, householdName } = useHomeKeepDataStore();
  const { role, isOwner } = useHouseholdAccess();
  const [isRenaming, setIsRenaming] = useState(false);

  return (
    <View style={layout.section}>
      <PageHeader
        eyebrow="Shared access"
        title={householdName}
        description={role ? `Your role: ${ROLE_LABELS[role]}` : undefined}
      >
        {isOwner ? (
          <AppButton label="Rename" variant="secondary" onPress={() => setIsRenaming(true)} />
        ) : null}
      </PageHeader>
      <MemberTable />
      {isOwner ? <InvitationsCard key={householdId} /> : null}
      <AppCard style={layout.formCard}>
        <AppText variant="titleSm">What each role can do</AppText>
        <DetailList
          rows={[
            ['Owner', 'Everything: members, roles, invitations and all shared records.'],
            ['Administrator', 'Add, change and delete all shared records.'],
            [
              'Member',
              'See all shared records, add new ones, and change only their own, unless the owner lets them edit the rest.',
            ],
          ]}
        />
        <AppText variant="caption" tone="muted">
          A record marked as private is seen only by the person who added it, not even by the owner.
        </AppText>
      </AppCard>
      <MyHouseholdsCard />
      <LeaveCard key={`leave-${householdId}`} />
      {isRenaming ? (
        <RenameDialog currentName={householdName} onClose={() => setIsRenaming(false)} />
      ) : null}
    </View>
  );
}

function RenameDialog({
  currentName,
  onClose,
}: {
  currentName: string;
  onClose: () => void;
}): React.JSX.Element {
  const layout = createWebLayoutStyles(usePalette());
  const { run, errorMsg, isPending } = useServiceAction();
  const [name, setName] = useState(currentName);

  const handleSave = async () => {
    const saved = await run(() => services.household.rename(name));
    if (!saved) return;
    showToast('Household renamed.');
    onClose();
  };

  return (
    <Dialog title="Rename household" onClose={onClose}>
      <TextField label="Household name" required value={name} onChange={setName} />
      <FormError message={errorMsg} />
      <View style={layout.linkRow}>
        <AppButton label="Save Name" loading={isPending} onPress={handleSave} />
        <AppButton label="Cancel" variant="secondary" onPress={onClose} />
      </View>
    </Dialog>
  );
}
