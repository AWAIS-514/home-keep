import React from 'react';
import { ScrollView, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { formatShortDate } from '@homekeep/shared';
import {
  AppButton,
  AppCard,
  AppText,
  SegmentedToggle,
  StatusPill,
  usePalette,
} from '@homekeep/ui';

import { createScreenStyles } from '../../styles/screen.styles';
import { type AdminTab, useAdminConsole } from './useAdminConsole';

export function AdminConsoleScreen(): React.JSX.Element {
  const palette = usePalette();
  const styles = createScreenStyles(palette);
  const vm = useAdminConsole();

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <SegmentedToggle<AdminTab>
          value={vm.tab}
          onChange={vm.setTab}
          options={[
            { value: 'catalog', label: 'Catalog' },
            { value: 'decoder', label: `KB (${vm.errorCodes.length})` },
            { value: 'audit', label: `Audit (${vm.auditLogs.length})` },
          ]}
        />

        {vm.tab === 'catalog' ? (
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
        ) : null}

        {vm.tab === 'decoder' ? (
          <>
            <AppCard style={styles.card}>
              <AppText variant="bodyStrong">Publish Error Code Entry</AppText>
              <View style={styles.formRow}>
                <TextInput
                  value={vm.codeCategory}
                  onChangeText={vm.setCodeCategory}
                  placeholder="Category"
                  placeholderTextColor={palette.muted}
                  style={[styles.input, styles.flexOne]}
                />
                <TextInput
                  value={vm.codeBrand}
                  onChangeText={vm.setCodeBrand}
                  placeholder="Brand"
                  placeholderTextColor={palette.muted}
                  style={[styles.input, styles.flexOne]}
                />
              </View>
              <View style={styles.formRow}>
                <TextInput
                  value={vm.codeModel}
                  onChangeText={vm.setCodeModel}
                  placeholder="Model (optional)"
                  placeholderTextColor={palette.muted}
                  style={[styles.input, styles.flexOne]}
                />
                <TextInput
                  value={vm.codeValue}
                  onChangeText={vm.setCodeValue}
                  placeholder="Code (e.g. F05)"
                  placeholderTextColor={palette.muted}
                  style={[styles.input, styles.flexOne]}
                />
              </View>
              <TextInput
                value={vm.codeTitle}
                onChangeText={vm.setCodeTitle}
                placeholder="Error title"
                placeholderTextColor={palette.muted}
                style={styles.input}
              />
              <TextInput
                value={vm.codeExplanation}
                onChangeText={vm.setCodeExplanation}
                placeholder="Explanation"
                placeholderTextColor={palette.muted}
                style={styles.input}
              />
              <AppButton label="Publish Error Code" variant="obsidian" onPress={vm.handlePublishCode} />
            </AppCard>

            <AppText variant="titleSm">User Feedback Queue ({vm.feedback.length})</AppText>
            {vm.feedback.map((fb) => (
              <AppCard key={fb.id} style={styles.compactCard}>
                <StatusPill
                  label={fb.helpful ? 'Helpful' : 'Flagged'}
                  tone={fb.helpful ? 'sage' : 'copper'}
                />
                <AppText variant="body">{fb.note ?? 'No comment'}</AppText>
                <AppText variant="caption" tone="muted">
                  {formatShortDate(fb.createdAt)}
                </AppText>
              </AppCard>
            ))}
          </>
        ) : null}

        {vm.tab === 'audit' ? (
          <>
            {vm.auditLogs.map((log) => (
              <AppCard key={log.id} style={styles.compactCard}>
                <View style={styles.rowBetween}>
                  <AppText variant="bodyStrong">{log.action}</AppText>
                  <AppText variant="caption" tone="muted">
                    {formatShortDate(log.timestamp)}
                  </AppText>
                </View>
                <AppText variant="caption" tone="muted">
                  {log.actor} • {log.target}
                </AppText>
              </AppCard>
            ))}
          </>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
