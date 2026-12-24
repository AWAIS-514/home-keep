import React from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { type HouseholdRole } from '@homekeep/shared';
import { AppButton, AppCard, AppText, StatusPill, usePalette } from '@homekeep/ui';

import { createScreenStyles } from '../../styles/screen.styles';
import { useHousehold } from './useHousehold';

const ROLES: readonly HouseholdRole[] = ['owner', 'admin', 'member'];

export function HouseholdScreen(): React.JSX.Element {
  const palette = usePalette();
  const styles = createScreenStyles(palette);
  const vm = useHousehold();

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <AppCard style={styles.card}>
          <AppText variant="bodyStrong">Household Name</AppText>
          <View style={styles.formRow}>
            <TextInput
              value={vm.nameInput}
              onChangeText={vm.setNameInput}
              placeholder="Household name"
              placeholderTextColor={palette.muted}
              style={[styles.input, styles.flexOne]}
            />
            <AppButton label="Save" variant="secondary" onPress={vm.handleRename} />
          </View>
        </AppCard>

        <AppCard style={styles.card}>
          <AppText variant="bodyStrong">Invite Household Member</AppText>
          <TextInput
            value={vm.inviteName}
            onChangeText={vm.setInviteName}
            placeholder="Full name"
            placeholderTextColor={palette.muted}
            style={styles.input}
          />
          <TextInput
            value={vm.inviteEmail}
            onChangeText={vm.setInviteEmail}
            placeholder="Email address"
            autoCapitalize="none"
            keyboardType="email-address"
            placeholderTextColor={palette.muted}
            style={styles.input}
          />
          <View style={styles.wrapRow}>
            {ROLES.map((role) => (
              <Pressable key={role} onPress={() => vm.setInviteRole(role)}>
                <StatusPill label={role} tone={vm.inviteRole === role ? 'copper' : 'neutral'} />
              </Pressable>
            ))}
          </View>
          <AppButton label="Send Invite" variant="obsidian" onPress={vm.handleInvite} />
        </AppCard>

        {vm.members.map((member) => (
          <AppCard key={member.userId} style={styles.card}>
            <View style={styles.rowBetween}>
              <View style={styles.info}>
                <AppText variant="bodyStrong">{member.name}</AppText>
                <AppText variant="caption" tone="muted">
                  {member.email} • {member.invitationStatus}
                </AppText>
              </View>
              <StatusPill
                label={member.role}
                tone={
                  member.role === 'owner'
                    ? 'copper'
                    : member.role === 'admin'
                      ? 'sage'
                      : 'neutral'
                }
              />
            </View>
            <View style={styles.wrapRow}>
              {ROLES.map((role) => (
                <Pressable key={role} onPress={() => vm.updateMemberRole(member.userId, role)}>
                  <StatusPill
                    label={`Set ${role}`}
                    tone={member.role === role ? 'sage' : 'neutral'}
                  />
                </Pressable>
              ))}
              {member.role !== 'owner' ? (
                <AppButton
                  label="Remove"
                  variant="ghost"
                  onPress={() => vm.removeMember(member.userId)}
                />
              ) : null}
            </View>
          </AppCard>
        ))}

        <AppButton label="Leave Household" variant="ghost" onPress={vm.handleLeave} />
      </ScrollView>
    </SafeAreaView>
  );
}
