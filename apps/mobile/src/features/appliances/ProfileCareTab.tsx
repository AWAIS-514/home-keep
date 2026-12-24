import React from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { formatShortDate } from '@homekeep/shared';
import { AppButton, AppCard, AppText, StatusPill, usePalette } from '@homekeep/ui';

import { createApplianceStyles } from './appliances.styles';
import type { useApplianceProfile } from './useApplianceProfile';

export function ProfileCareTab({
  vm,
}: {
  vm: ReturnType<typeof useApplianceProfile>;
}): React.JSX.Element {
  const palette = usePalette();
  const styles = createApplianceStyles(palette);

  return (
    <View style={styles.section}>
      <AppCard style={styles.card}>
        <AppText variant="bodyStrong">Add Maintenance Task</AppText>
        <TextInput
          value={vm.careTitle}
          onChangeText={vm.setCareTitle}
          placeholder="Task (e.g. Clean drain filter)"
          placeholderTextColor={palette.muted}
          style={styles.input}
        />
        <TextInput
          value={vm.careDueDate}
          onChangeText={vm.setCareDueDate}
          placeholder="Due YYYY-MM-DD"
          placeholderTextColor={palette.muted}
          style={styles.input}
        />
        <AppButton label="Save Care Task" variant="obsidian" onPress={vm.handleAddCare} />
      </AppCard>
      {vm.applianceCare.map((task) => (
        <AppCard key={task.id} style={styles.rowBetween}>
          <View style={styles.info}>
            <AppText variant="bodyStrong">{task.title}</AppText>
            <AppText variant="caption" tone="muted">
              Due {formatShortDate(task.dueDate)}
            </AppText>
          </View>
          <Pressable onPress={() => vm.handleToggleCareDone(task.id, task.status)}>
            <StatusPill
              label={task.status}
              tone={task.status === 'completed' ? 'sage' : 'copper'}
            />
          </Pressable>
        </AppCard>
      ))}
    </View>
  );
}
