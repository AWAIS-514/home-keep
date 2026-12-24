import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { formatCurrency } from '@homekeep/shared';
import { AppButton, AppCard, AppText, ProgressBar, StatusPill, usePalette } from '@homekeep/ui';

import { createScreenStyles } from '../../styles/screen.styles';
import { useReports } from './useReports';

const CURRENCIES: readonly string[] = ['USD', 'EUR', 'GBP', 'PKR'];

export function ReportsScreen(): React.JSX.Element {
  const palette = usePalette();
  const styles = createScreenStyles(palette);
  const vm = useReports();

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.wrapRow}>
          {vm.categories.map((cat) => (
            <Pressable key={cat} onPress={() => vm.setCategoryFilter(cat)}>
              <StatusPill label={cat} tone={vm.categoryFilter === cat ? 'copper' : 'neutral'} />
            </Pressable>
          ))}
        </ScrollView>

        <View style={styles.wrapRow}>
          {CURRENCIES.map((cur) => (
            <Pressable key={cur} onPress={() => vm.setCurrency(cur)}>
              <StatusPill label={cur} tone={vm.currency === cur ? 'sage' : 'neutral'} />
            </Pressable>
          ))}
        </View>

        <AppCard style={styles.card}>
          <AppText variant="caption" tone="muted">
            Total Recorded Ownership Spend ({vm.categoryFilter})
          </AppText>
          <AppText variant="titleLg">{formatCurrency(vm.grandTotal, vm.currency)}</AppText>
          <ProgressBar value={88} tone="obsidian" height={10} />
          <View style={styles.rowBetween}>
            <AppText variant="caption" tone="muted">
              Purchases: {formatCurrency(vm.purchasesTotal, vm.currency)}
            </AppText>
            <AppText variant="caption" tone="muted">
              Repairs: {formatCurrency(vm.repairsTotal, vm.currency)}
            </AppText>
          </View>
          <AppText variant="caption" tone="muted">
            Maintenance: {formatCurrency(vm.maintenanceTotal, vm.currency)}
          </AppText>
          <AppText variant="caption" tone="muted">
            Totals are calculated from user-entered records and may be incomplete.
          </AppText>
          <AppButton label="Export CSV Summary" variant="primary" onPress={vm.handleExportCsv} />
        </AppCard>

        <AppText variant="titleSm">Product-Level Ownership Cost</AppText>
        {vm.breakdown.map((item) => (
          <AppCard key={item.id} style={styles.compactCard}>
            <View style={styles.rowBetween}>
              <AppText variant="bodyStrong">{item.name}</AppText>
              <AppText variant="bodyStrong" tone="copper">
                {formatCurrency(item.total, vm.currency)}
              </AppText>
            </View>
            <AppText variant="caption" tone="muted">
              Purchase: {formatCurrency(item.purchase, vm.currency)} • Repairs:{' '}
              {formatCurrency(item.repairs, vm.currency)} • Care:{' '}
              {formatCurrency(item.care, vm.currency)}
            </AppText>
          </AppCard>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
