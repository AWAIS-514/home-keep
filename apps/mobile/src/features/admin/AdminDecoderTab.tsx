import React from 'react';
import { TextInput, View } from 'react-native';

import { formatShortDate } from '@homekeep/shared';
import { AppButton, AppCard, AppText, StatusPill, usePalette } from '@homekeep/ui';

import { createScreenStyles } from '../../styles/screen.styles';
import type { useAdminConsole } from './useAdminConsole';

export function AdminDecoderTab({
  vm,
}: {
  vm: ReturnType<typeof useAdminConsole>;
}): React.JSX.Element {
  const palette = usePalette();
  const styles = createScreenStyles(palette);

  return (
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
  );
}
