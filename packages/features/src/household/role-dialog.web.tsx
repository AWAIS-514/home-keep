import React from 'react';
import { View } from 'react-native';

import type { HouseholdMember } from '@homekeep/shared';
import { AppButton, AppText, usePalette } from '@homekeep/ui';

import { ROLE_CHOICES, type RoleChoice } from './household-options';
import { useHouseholdWebChrome } from './components/web-chrome';
import { useRoleDialog } from './hooks/use-role-dialog';

export function RoleDialog({
  member,
  onClose,
}: {
  member: HouseholdMember;
  onClose: () => void;
}): React.JSX.Element {
  const { Dialog, FormError, SelectField, createLayoutStyles } = useHouseholdWebChrome();
  const layout = createLayoutStyles(usePalette());
  const vm = useRoleDialog(member, onClose);

  return (
    <Dialog title={`Role of ${member.name}`} onClose={onClose}>
      <SelectField
        label="Role"
        options={ROLE_CHOICES}
        value={vm.choice}
        onChange={(value: string) => vm.setChoice(value as RoleChoice)}
      />
      {vm.choice === 'owner' ? (
        <AppText variant="body">
          A household has one owner. {member.name} takes over, and you become an administrator who
          can no longer manage members.
        </AppText>
      ) : null}
      <FormError message={vm.errorMsg} />
      <View style={layout.linkRow}>
        <AppButton
          label={vm.choice === 'owner' ? 'Hand Over Household' : 'Save Role'}
          loading={vm.isPending}
          onPress={vm.handleSave}
        />
        <AppButton label="Cancel" variant="secondary" onPress={onClose} />
      </View>
    </Dialog>
  );
}
