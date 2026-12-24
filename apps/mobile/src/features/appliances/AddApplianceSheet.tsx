import React from 'react';
import { Pressable, View } from 'react-native';
import { BottomSheetTextInput } from '@gorhom/bottom-sheet';

import { type ApplianceStatus } from '@homekeep/shared';
import { AppButton, AppText, StatusPill, usePalette } from '@homekeep/ui';

import { FormBottomSheet } from '../../components';
import { createApplianceStyles } from './appliances.styles';
import type { useApplianceVault } from './useApplianceVault';

const ADD_STATUSES: readonly ApplianceStatus[] = [
  'active',
  'stored',
  'sold',
  'donated',
  'disposed',
];

interface AddApplianceSheetProps {
  vm: ReturnType<typeof useApplianceVault>;
}

export function AddApplianceSheet({ vm }: AddApplianceSheetProps): React.JSX.Element {
  const palette = usePalette();
  const styles = createApplianceStyles(palette);

  return (
    <FormBottomSheet
      sheetRef={vm.addSheetRef}
      title="Add Product / Appliance"
      onClose={vm.closeAddSheet}
      snapPoints={['82%', '94%']}
    >
      <BottomSheetTextInput
        value={vm.name}
        onChangeText={vm.setName}
        placeholder="Product name"
        placeholderTextColor={palette.muted}
        style={styles.input}
      />

      <View style={styles.formRow}>
        <BottomSheetTextInput
          value={vm.brand}
          onChangeText={vm.setBrand}
          placeholder="Brand"
          placeholderTextColor={palette.muted}
          style={[styles.input, styles.flexOne]}
        />
        <BottomSheetTextInput
          value={vm.model}
          onChangeText={vm.setModel}
          placeholder="Model number"
          placeholderTextColor={palette.muted}
          style={[styles.input, styles.flexOne]}
        />
      </View>

      <View style={styles.formRow}>
        <BottomSheetTextInput
          value={vm.category}
          onChangeText={vm.setCategory}
          placeholder="Category"
          placeholderTextColor={palette.muted}
          style={[styles.input, styles.flexOne]}
        />
        <BottomSheetTextInput
          value={vm.room}
          onChangeText={vm.setRoom}
          placeholder="Room / Location"
          placeholderTextColor={palette.muted}
          style={[styles.input, styles.flexOne]}
        />
      </View>

      <View style={styles.formRow}>
        <BottomSheetTextInput
          value={vm.serialNumber}
          onChangeText={vm.setSerialNumber}
          placeholder="Serial (optional)"
          placeholderTextColor={palette.muted}
          style={[styles.input, styles.flexOne]}
        />
        <BottomSheetTextInput
          value={vm.purchasePrice}
          onChangeText={vm.setPurchasePrice}
          placeholder="Price (optional)"
          keyboardType="decimal-pad"
          placeholderTextColor={palette.muted}
          style={[styles.input, styles.flexOne]}
        />
      </View>

      <View style={styles.formRow}>
        <BottomSheetTextInput
          value={vm.purchaseDate}
          onChangeText={vm.setPurchaseDate}
          placeholder="Purchase YYYY-MM-DD"
          placeholderTextColor={palette.muted}
          style={[styles.input, styles.flexOne]}
        />
        <BottomSheetTextInput
          value={vm.installationDate}
          onChangeText={vm.setInstallationDate}
          placeholder="Installed YYYY-MM-DD"
          placeholderTextColor={palette.muted}
          style={[styles.input, styles.flexOne]}
        />
      </View>

      <BottomSheetTextInput
        value={vm.notes}
        onChangeText={vm.setNotes}
        placeholder="Notes (optional)"
        placeholderTextColor={palette.muted}
        style={styles.input}
      />

      <View style={styles.wrapRow}>
        {ADD_STATUSES.map((st) => (
          <Pressable key={st} onPress={() => vm.setStatus(st)}>
            <StatusPill label={st} tone={vm.status === st ? 'copper' : 'neutral'} />
          </Pressable>
        ))}
      </View>

      {vm.formError ? (
        <AppText variant="caption" tone="danger">
          {vm.formError}
        </AppText>
      ) : null}

      <AppButton label="Save Appliance" variant="obsidian" onPress={vm.handleAdd} />
    </FormBottomSheet>
  );
}
