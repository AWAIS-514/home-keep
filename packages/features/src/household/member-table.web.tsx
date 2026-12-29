import React from 'react';
import { View } from 'react-native';

import { type HouseholdMember } from '@homekeep/shared';
import { AppButton, StatusPill, usePalette } from '@homekeep/ui';

import { describeRole } from './household-options';
import { useHouseholdWebChrome } from './components/web-chrome';
import { RoleDialog } from './role-dialog.web';
import { useMemberTable } from './hooks/use-member-table';

export function MemberTable(): React.JSX.Element {
  const { ConfirmDialog, DataTable, SectionCard, createLayoutStyles } = useHouseholdWebChrome();
  const layout = createLayoutStyles(usePalette());
  const vm = useMemberTable();

  const columns = [
    {
      key: 'name',
      header: 'Name',
      render: (m: HouseholdMember) => (m.userId === vm.userId ? `${m.name} (you)` : m.name),
    },
    { key: 'email', header: 'Email', render: (m: HouseholdMember) => m.email },
    {
      key: 'role',
      header: 'Role',
      render: (m: HouseholdMember) => (
        <StatusPill label={describeRole(m)} tone={m.role === 'owner' ? 'copper' : 'neutral'} />
      ),
    },
  ];
  if (vm.isOwner) {
    columns.push({
      key: 'actions',
      header: 'Actions',
      align: 'end',
      render: (m: HouseholdMember) =>
        m.userId === vm.userId ? (
          '—'
        ) : (
          <View style={layout.linkRow}>
            <AppButton
              size="sm"
              label="Change Role"
              accessibilityLabel={`Change the role of ${m.name}`}
              variant="secondary"
              onPress={() => vm.setChanging(m)}
            />
            <AppButton
              size="sm"
              label="Remove"
              accessibilityLabel={`Remove ${m.name}`}
              variant="ghost"
              onPress={() => vm.setRemoving(m)}
            />
          </View>
        ),
    } as (typeof columns)[number]);
  }

  return (
    <SectionCard title="Members">
      <DataTable
        caption="Household members"
        columns={columns}
        rows={vm.members}
        getRowKey={(m: HouseholdMember) => m.userId}
      />
      {vm.changing ? <RoleDialog member={vm.changing} onClose={() => vm.setChanging(null)} /> : null}
      {vm.removing ? (
        <ConfirmDialog
          title={`Remove ${vm.removing.name}?`}
          message="They lose access at once. What they shared stays here and becomes yours to look after. Their private records go with them."
          confirmLabel="Remove Member"
          isPending={vm.isPending}
          errorMsg={vm.errorMsg}
          onConfirm={vm.handleRemove}
          onClose={() => {
            vm.setErrorMsg('');
            vm.setRemoving(null);
          }}
        />
      ) : null}
    </SectionCard>
  );
}
