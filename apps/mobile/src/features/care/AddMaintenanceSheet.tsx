import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { BottomSheetTextInput } from '@gorhom/bottom-sheet';

import { AppButton, StatusPill, usePalette } from '@homekeep/ui';

import { FormBottomSheet } from '../../components';
import { createScreenStyles } from '../../styles/screen.styles';
import type { useMaintenance } from './useMaintenance';

const INTERVALS: readonly number[] = [30, 90, 180, 365];

export function AddMaintenanceSheet({
  vm,
}: {
  vm: ReturnType<typeof useMaintenance>;
}): React.JSX.Element {
  const palette = usePalette();
  const styles = createScreenStyles(palette);

  return (
    <FormBottomSheet
      sheetRef={vm.addSheetRef}
      title="New Maintenance Task"
      onClose={vm.closeAddSheet}
      snapPoints={['76%', '92%']}
    >
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.wrapRow}
      >
        {vm.appliances.map((app) => (
          <Pressable key={app.id} onPress={() => vm.setSelectedApplianceId(app.id)}>
            <StatusPill
              label={app.name}
              tone={vm.selectedApplianceId === app.id ? 'sage' : 'neutral'}
            />
          </Pressable>
        ))}
      </ScrollView>

      <BottomSheetTextInput
        value={vm.title}
        onChangeText={vm.setTitle}
        placeholder="Task description"
        placeholderTextColor={palette.muted}
        style={styles.input}
      />

      <View style={styles.formRow}>
        <BottomSheetTextInput
          value={vm.dueDate}
          onChangeText={vm.setDueDate}
          placeholder="Due YYYY-MM-DD"
          placeholderTextColor={palette.muted}
          style={[styles.input, styles.flexOne]}
        />
        <BottomSheetTextInput
          value={vm.estimatedCost}
          onChangeText={vm.setEstimatedCost}
          placeholder="Est. Cost"
          keyboardType="decimal-pad"
          placeholderTextColor={palette.muted}
          style={[styles.input, styles.flexOne]}
        />
      </View>

      <View style={styles.wrapRow}>
        {INTERVALS.map((d) => (
          <Pressable key={d} onPress={() => vm.setRepeatDays(d)}>
            <StatusPill label={`Every ${d}d`} tone={vm.repeatDays === d ? 'copper' : 'neutral'} />
          </Pressable>
        ))}
      </View>

      <BottomSheetTextInput
        value={vm.notes}
        onChangeText={vm.setNotes}
        placeholder="Notes (optional)"
        placeholderTextColor={palette.muted}
        style={styles.input}
      />

      <AppButton label="Save Care Task" variant="obsidian" onPress={vm.handleAdd} />
    </FormBottomSheet>
  );
}
