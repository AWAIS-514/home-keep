import React from 'react';
import { View } from 'react-native';

import { AppButton, AppCard, AppText, usePalette } from '@homekeep/ui';

import { ROLE_LABELS } from './household-options';
import { useHouseholdWebChrome } from './components/web-chrome';
import { InvitationsCard } from './invitations-card.web';
import { LeaveCard } from './leave-card.web';
import { MemberTable } from './member-table.web';
import { MyHouseholdsCard } from './my-households-card.web';
import { RenameDialog } from './rename-dialog.web';
import { useHouseholdView } from './use-household-view';

export function HouseholdView(): React.JSX.Element {
  const { DetailList, PageHeader, createLayoutStyles } = useHouseholdWebChrome();
  const layout = createLayoutStyles(usePalette());
  const vm = useHouseholdView();

  return (
    <View style={layout.section}>
      <PageHeader
        eyebrow="Shared access"
        title={vm.householdName}
        description={vm.role ? `Your role: ${ROLE_LABELS[vm.role]}` : undefined}
      >
        {vm.isOwner ? (
          <AppButton label="Rename" variant="secondary" onPress={() => vm.setIsRenaming(true)} />
        ) : null}
      </PageHeader>
      <MemberTable />
      {vm.isOwner ? <InvitationsCard key={vm.householdId} /> : null}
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
      <LeaveCard key={`leave-${vm.householdId}`} />
      {vm.isRenaming ? (
        <RenameDialog currentName={vm.householdName} onClose={() => vm.setIsRenaming(false)} />
      ) : null}
    </View>
  );
}
