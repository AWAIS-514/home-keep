import React from 'react';
import { Image, Pressable, ScrollView, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { type ApplianceStatus, formatShortDate } from '@homekeep/shared';
import { AppButton, AppCard, AppText, SegmentedToggle, StatusPill, usePalette } from '@homekeep/ui';

import type { RootStackParamList } from '../../navigation/types';
import { createApplianceStyles } from './appliances.styles';
import type { MobileProfileTab } from './appliances.types';
import { ProfileCareTab } from './ProfileCareTab';
import { ProfileCoverageTab } from './ProfileCoverageTab';
import { ProfileDocsTab } from './ProfileDocsTab';
import { ProfilePurchasesTab } from './ProfilePurchasesTab';
import { ProfileRepairsTab } from './ProfileRepairsTab';
import { useApplianceProfile } from './useApplianceProfile';

type Props = NativeStackScreenProps<RootStackParamList, 'ApplianceProfile'>;

const STATUSES: readonly ApplianceStatus[] = ['active', 'stored', 'sold', 'donated', 'disposed'];

export function ApplianceProfileScreen({ route, navigation }: Props): React.JSX.Element {
  const palette = usePalette();
  const styles = createApplianceStyles(palette);
  const vm = useApplianceProfile(route.params.applianceId);

  if (!vm.appliance) {
    return (
      <View style={[styles.container, styles.scroll]}>
        <AppText variant="body" tone="muted">
          Appliance not found.
        </AppText>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView style={styles.container} contentContainerStyle={styles.scroll}>
        {vm.feedbackMsg ? (
          <AppCard variant="copperSoft">
            <AppText variant="bodyStrong" tone="copper">
              {vm.feedbackMsg}
            </AppText>
          </AppCard>
        ) : null}

        <AppCard style={styles.hero}>
          {vm.appliance.imageUrl ? (
            <Image
              source={{ uri: vm.appliance.imageUrl }}
              style={styles.heroImage}
              resizeMode="cover"
            />
          ) : null}
          <View style={styles.rowBetween}>
            <StatusPill label={vm.appliance.status.toUpperCase()} tone="sage" />
            <AppButton
              label={vm.editingProfile ? 'Cancel Edit' : 'Edit Profile'}
              variant="secondary"
              onPress={() => vm.setEditingProfile(!vm.editingProfile)}
            />
          </View>
          <AppText variant="titleMd">{vm.appliance.name}</AppText>
          <AppText variant="caption" tone="muted">
            {vm.appliance.brand} • {vm.appliance.model} • {vm.appliance.category} •{' '}
            {vm.appliance.roomLocation}
          </AppText>
          {vm.appliance.serialNumber ? (
            <AppText variant="caption" tone="muted">
              Serial: {vm.appliance.serialNumber}
            </AppText>
          ) : null}
          {vm.appliance.installationDate ? (
            <AppText variant="caption" tone="muted">
              Installed: {formatShortDate(vm.appliance.installationDate)}
            </AppText>
          ) : null}

          <View style={styles.sectionDivider}>
            <AppText variant="caption" tone="muted">
              Product Status
            </AppText>
            <View style={styles.wrapRow}>
              {STATUSES.map((st) => (
                <Pressable key={st} onPress={() => vm.updateApplianceStatus(vm.appliance!.id, st)}>
                  <StatusPill label={st} tone={vm.appliance?.status === st ? 'copper' : 'neutral'} />
                </Pressable>
              ))}
            </View>
          </View>

          {vm.editingProfile ? (
            <View style={styles.sectionDivider}>
              <AppText variant="bodyStrong">Update Appliance Info</AppText>
              <TextInput
                value={vm.editName}
                onChangeText={vm.setEditName}
                placeholder="Name"
                placeholderTextColor={palette.muted}
                style={styles.input}
              />
              <View style={styles.formRow}>
                <TextInput
                  value={vm.editBrand}
                  onChangeText={vm.setEditBrand}
                  placeholder="Brand"
                  placeholderTextColor={palette.muted}
                  style={[styles.input, styles.flexOne]}
                />
                <TextInput
                  value={vm.editModel}
                  onChangeText={vm.setEditModel}
                  placeholder="Model"
                  placeholderTextColor={palette.muted}
                  style={[styles.input, styles.flexOne]}
                />
              </View>
              <View style={styles.formRow}>
                <TextInput
                  value={vm.editCategory}
                  onChangeText={vm.setEditCategory}
                  placeholder="Category"
                  placeholderTextColor={palette.muted}
                  style={[styles.input, styles.flexOne]}
                />
                <TextInput
                  value={vm.editRoom}
                  onChangeText={vm.setEditRoom}
                  placeholder="Room"
                  placeholderTextColor={palette.muted}
                  style={[styles.input, styles.flexOne]}
                />
              </View>
              <View style={styles.formRow}>
                <TextInput
                  value={vm.editSerial}
                  onChangeText={vm.setEditSerial}
                  placeholder="Serial"
                  placeholderTextColor={palette.muted}
                  style={[styles.input, styles.flexOne]}
                />
                <TextInput
                  value={vm.editInstallDate}
                  onChangeText={vm.setEditInstallDate}
                  placeholder="Installed YYYY-MM-DD"
                  placeholderTextColor={palette.muted}
                  style={[styles.input, styles.flexOne]}
                />
              </View>
              <TextInput
                value={vm.editNotes}
                onChangeText={vm.setEditNotes}
                placeholder="Notes"
                placeholderTextColor={palette.muted}
                style={styles.input}
              />
              <AppButton
                label="Save Profile Changes"
                variant="obsidian"
                onPress={vm.handleSaveProfile}
              />
            </View>
          ) : null}
        </AppCard>

        <SegmentedToggle<MobileProfileTab>
          value={vm.tab}
          onChange={vm.setTab}
          options={[
            { value: 'coverage', label: 'Coverage' },
            { value: 'purchases', label: `Receipts (${vm.appliancePurchases.length})` },
            { value: 'care', label: `Care (${vm.applianceCare.length})` },
            { value: 'docs', label: `Docs (${vm.applianceDocs.length})` },
            { value: 'repairs', label: `Repairs (${vm.applianceRepairs.length})` },
          ]}
        />

        {vm.tab === 'coverage' ? <ProfileCoverageTab vm={vm} /> : null}
        {vm.tab === 'purchases' ? <ProfilePurchasesTab vm={vm} /> : null}
        {vm.tab === 'care' ? <ProfileCareTab vm={vm} /> : null}
        {vm.tab === 'docs' ? <ProfileDocsTab vm={vm} /> : null}
        {vm.tab === 'repairs' ? <ProfileRepairsTab vm={vm} /> : null}

        <AppButton
          label="Open Error Decoder"
          variant="obsidian"
          onPress={() => navigation.navigate('MainTabs', { screen: 'Decoder' })}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
