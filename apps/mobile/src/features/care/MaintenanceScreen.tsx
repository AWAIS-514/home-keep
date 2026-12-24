import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { formatCurrency, formatShortDate } from '@homekeep/shared';
import { AppButton, AppCard, AppText, StatusPill, usePalette } from '@homekeep/ui';

import { createScreenStyles } from '../../styles/screen.styles';
import { AddMaintenanceSheet } from './AddMaintenanceSheet';
import { MAINTENANCE_TEMPLATES, useMaintenance } from './useMaintenance';

export function MaintenanceScreen(): React.JSX.Element {
  const palette = usePalette();
  const styles = createScreenStyles(palette);
  const vm = useMaintenance();

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.rowBetween}>
          <View style={styles.info}>
            <AppText variant="caption" tone="muted">
              Suggested templates are general guidance only.
            </AppText>
          </View>
          <AppButton label="+ Add Task" variant="primary" onPress={vm.openAddSheet} />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.wrapRow}
        >
          {MAINTENANCE_TEMPLATES.map((tpl) => (
            <Pressable key={tpl.title} onPress={() => vm.applyTemplate(tpl)}>
              <StatusPill label={`+ ${tpl.title}`} tone="copper" />
            </Pressable>
          ))}
        </ScrollView>

        {vm.maintenance.map((task) => {
          const isDone = task.status === 'completed';
          return (
            <AppCard key={task.id} style={styles.card}>
              <View style={styles.rowBetween}>
                <View style={styles.info}>
                  <AppText variant="bodyStrong">{task.title}</AppText>
                  <AppText variant="caption" tone="muted">
                    {task.applianceName} • Due {formatShortDate(task.dueDate)}
                    {task.repeatIntervalDays ? ` • Every ${task.repeatIntervalDays}d` : ''}
                  </AppText>
                  {task.estimatedCost > 0 ? (
                    <AppText variant="caption" tone="copper">
                      Cost: {formatCurrency(task.estimatedCost, task.currency)}
                    </AppText>
                  ) : null}
                  {task.notes ? (
                    <AppText variant="caption" tone="muted">
                      Note: {task.notes}
                    </AppText>
                  ) : null}
                </View>
                <StatusPill
                  label={task.status}
                  tone={isDone ? 'sage' : task.status === 'skipped' ? 'neutral' : 'copper'}
                />
              </View>

              <View style={styles.wrapRow}>
                <AppButton
                  label={isDone ? 'Reopen' : 'Complete'}
                  variant={isDone ? 'secondary' : 'primary'}
                  onPress={() =>
                    vm.updateMaintenanceStatus(task.id, isDone ? 'upcoming' : 'completed')
                  }
                />
                {!isDone ? (
                  <>
                    <AppButton
                      label="Skip"
                      variant="secondary"
                      onPress={() => vm.updateMaintenanceStatus(task.id, 'skipped')}
                    />
                    <AppButton
                      label="+30d"
                      variant="ghost"
                      onPress={() => vm.handleReschedule30(task.id, task.dueDate)}
                    />
                  </>
                ) : null}
              </View>
            </AppCard>
          );
        })}
      </ScrollView>

      <AddMaintenanceSheet vm={vm} />
    </SafeAreaView>
  );
}
