import React from 'react';
import { TextInput, View } from 'react-native';

import { AppButton, AppCard, AppText, StatusPill, usePalette } from '@homekeep/ui';

import { createScreenStyles } from '../../styles/screen.styles';
import type { useAdminConsole } from './useAdminConsole';

export function AdminCatalogTab({
  vm,
}: {
  vm: ReturnType<typeof useAdminConsole>;
}): React.JSX.Element {
  const palette = usePalette();
  const styles = createScreenStyles(palette);

  return (
    <>
      <AppCard style={styles.card}>
        <AppText variant="bodyStrong">Categories ({vm.categories.length})</AppText>
        <View style={styles.wrapRow}>
          {vm.categories.map((c) => (
            <StatusPill key={c} label={c} tone="neutral" />
          ))}
        </View>
        <View style={styles.formRow}>
          <TextInput
            value={vm.newCategory}
            onChangeText={vm.setNewCategory}
            placeholder="Add category"
            placeholderTextColor={palette.muted}
            style={[styles.input, styles.flexOne]}
          />
          <AppButton label="Add" variant="primary" onPress={vm.handleAddCategory} />
        </View>
      </AppCard>

      <AppCard style={styles.card}>
        <AppText variant="bodyStrong">Brands ({vm.brands.length})</AppText>
        <View style={styles.wrapRow}>
          {vm.brands.map((b) => (
            <StatusPill key={b} label={b} tone="sage" />
          ))}
        </View>
        <View style={styles.formRow}>
          <TextInput
            value={vm.newBrand}
            onChangeText={vm.setNewBrand}
            placeholder="Add brand"
            placeholderTextColor={palette.muted}
            style={[styles.input, styles.flexOne]}
          />
          <AppButton label="Add" variant="primary" onPress={vm.handleAddBrand} />
        </View>
      </AppCard>

      <AppCard style={styles.card}>
        <AppText variant="bodyStrong">Models ({vm.models.length})</AppText>
        <View style={styles.wrapRow}>
          {vm.models.map((m) => (
            <StatusPill key={m} label={m} tone="copper" />
          ))}
        </View>
        <View style={styles.formRow}>
          <TextInput
            value={vm.newModel}
            onChangeText={vm.setNewModel}
            placeholder="Add model number"
            placeholderTextColor={palette.muted}
            style={[styles.input, styles.flexOne]}
          />
          <AppButton label="Add" variant="primary" onPress={vm.handleAddModel} />
        </View>
      </AppCard>
    </>
  );
}
