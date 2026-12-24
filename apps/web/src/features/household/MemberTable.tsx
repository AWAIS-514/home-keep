import React, { useState } from 'react';
import { View } from 'react-native';

import { type HouseholdMember, useAuthStore, useHomeKeepDataStore } from '@homekeep/shared';
import { AppButton, AppText, StatusPill, usePalette } from '@homekeep/ui';

import {
  ConfirmDialog,
  DataTable,
  Dialog,
  FormError,
  SectionCard,
  SelectField,
  type TableColumn,
} from '../../components';
import { showToast } from '../../core/feedback';
import { services, useServiceAction } from '../../core/services';
import { createWebLayoutStyles } from '../../styles/layout.styles';
import { useHouseholdAccess } from '../sharing';
import { describeRole, getRoleChoice, ROLE_CHOICES, type RoleChoice } from './householdOptions';

export function MemberTable(): React.JSX.Element {
  const layout = createWebLayoutStyles(usePalette());
  const members = useHomeKeepDataStore((s) => s.members);
  const userId = useAuthStore((s) => s.user?.id);
  const { isOwner } = useHouseholdAccess();
  const { run, errorMsg, setErrorMsg, isPending } = useServiceAction();
  const [changing, setChanging] = useState<HouseholdMember | null>(null);
  const [removing, setRemoving] = useState<HouseholdMember | null>(null);

  const columns: TableColumn<HouseholdMember>[] = [
    {
      key: 'name',
      header: 'Name',
      render: (m) => (m.userId === userId ? `${m.name} (you)` : m.name),
    },
    { key: 'email', header: 'Email', render: (m) => m.email },
    {
      key: 'role',
      header: 'Role',
      render: (m) => (
        <StatusPill label={describeRole(m)} tone={m.role === 'owner' ? 'copper' : 'neutral'} />
      ),
    },
  ];
  if (isOwner) {
    columns.push({
      key: 'actions',
      header: 'Actions',
      align: 'end',
      render: (m) =>
        m.userId === userId ? (
          '—'
        ) : (
          <View style={layout.linkRow}>
            <AppButton
              size="sm"
              label="Change Role"
              accessibilityLabel={`Change the role of ${m.name}`}
              variant="secondary"
              onPress={() => setChanging(m)}
            />
            <AppButton
              size="sm"
              label="Remove"
              accessibilityLabel={`Remove ${m.name}`}
              variant="ghost"
              onPress={() => setRemoving(m)}
            />
          </View>
        ),
    });
  }

  const handleRemove = async () => {
    if (!removing) return;
    const removed = await run(() => services.household.remove(removing.userId));
    if (!removed) return;
    setRemoving(null);
    showToast(`${removing.name} was removed.`);
  };

  return (
    <SectionCard title="Members">
      <DataTable
        caption="Household members"
        columns={columns}
        rows={members}
        getRowKey={(m) => m.userId}
      />
      {changing ? <RoleDialog member={changing} onClose={() => setChanging(null)} /> : null}
      {removing ? (
        <ConfirmDialog
          title={`Remove ${removing.name}?`}
          message="They lose access at once. What they shared stays here and becomes yours to look after. Their private records go with them."
          confirmLabel="Remove Member"
          isPending={isPending}
          errorMsg={errorMsg}
          onConfirm={handleRemove}
          onClose={() => {
            setErrorMsg('');
            setRemoving(null);
          }}
        />
      ) : null}
    </SectionCard>
  );
}

function RoleDialog({
  member,
  onClose,
}: {
  member: HouseholdMember;
  onClose: () => void;
}): React.JSX.Element {
  const layout = createWebLayoutStyles(usePalette());
  const { run, errorMsg, isPending } = useServiceAction();
  const [choice, setChoice] = useState<RoleChoice>(getRoleChoice(member));

  const handleSave = async () => {
    const saved = await run(async () => {
      await services.household.setRole(member.userId, choice === 'editor' ? 'member' : choice);
      if (choice === 'editor') await services.household.setCanEditShared(member.userId, true);
    });
    if (!saved) return;
    showToast('Role updated.');
    onClose();
  };

  return (
    <Dialog title={`Role of ${member.name}`} onClose={onClose}>
      <SelectField
        label="Role"
        options={ROLE_CHOICES}
        value={choice}
        onChange={(value) => setChoice(value as RoleChoice)}
      />
      {choice === 'owner' ? (
        <AppText variant="body">
          A household has one owner. {member.name} takes over, and you become an administrator who
          can no longer manage members.
        </AppText>
      ) : null}
      <FormError message={errorMsg} />
      <View style={layout.linkRow}>
        <AppButton
          label={choice === 'owner' ? 'Hand Over Household' : 'Save Role'}
          loading={isPending}
          onPress={handleSave}
        />
        <AppButton label="Cancel" variant="secondary" onPress={onClose} />
      </View>
    </Dialog>
  );
}
