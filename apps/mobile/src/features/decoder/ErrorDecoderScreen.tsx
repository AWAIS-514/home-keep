import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';

import { AppButton, AppCard, AppText, SearchBar, StatusPill, usePalette } from '@homekeep/ui';

import { FormBottomSheet } from '../../components';
import { createDecoderStyles } from './decoder.styles';
import { getMobileApplicabilityMeta, useErrorDecoder } from './useErrorDecoder';

const PICKER_TITLES = {
  category: 'Select Appliance Category',
  brand: 'Select Brand',
  model: 'Select Model',
} as const;

export function ErrorDecoderScreen(): React.JSX.Element {
  const palette = usePalette();
  const styles = createDecoderStyles(palette);
  const vm = useErrorDecoder();

  const applicabilityMeta = vm.activeResult
    ? getMobileApplicabilityMeta(vm.activeResult.applicability)
    : null;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <AppText variant="caption" tone="copper">
            Public Knowledge Base
          </AppText>
          <AppText variant="titleMd">Error Code Decoder</AppText>
        </View>

        <SearchBar
          value={vm.codeQuery}
          onChangeText={vm.setCodeQuery}
          placeholder="Search code or symptom (e.g. 4C, E24, IF E)"
        />

        <AppCard style={styles.selectorCard}>
          <View style={styles.selectorRow}>
            <Pressable style={styles.selectorTile} onPress={() => vm.openPicker('category')}>
              <AppText variant="caption" tone="muted">
                Category
              </AppText>
              <View style={styles.selectorValRow}>
                <AppText variant="bodyStrong" numberOfLines={1} style={styles.selectorValueText}>
                  {vm.category}
                </AppText>
                <Ionicons name="chevron-down" size={14} color={palette.muted} />
              </View>
            </Pressable>

            <Pressable style={styles.selectorTile} onPress={() => vm.openPicker('brand')}>
              <AppText variant="caption" tone="muted">
                Brand
              </AppText>
              <View style={styles.selectorValRow}>
                <AppText variant="bodyStrong" numberOfLines={1} style={styles.selectorValueText}>
                  {vm.brand}
                </AppText>
                <Ionicons name="chevron-down" size={14} color={palette.muted} />
              </View>
            </Pressable>

            <Pressable style={styles.selectorTile} onPress={() => vm.openPicker('model')}>
              <AppText variant="caption" tone="muted">
                Model
              </AppText>
              <View style={styles.selectorValRow}>
                <AppText variant="bodyStrong" numberOfLines={1} style={styles.selectorValueText}>
                  {vm.model}
                </AppText>
                <Ionicons name="chevron-down" size={14} color={palette.muted} />
              </View>
            </Pressable>
          </View>
        </AppCard>

        {vm.activeResult && applicabilityMeta ? (
          <View style={styles.section}>
            <AppCard variant="obsidian" style={styles.heroCodeCard}>
              <View style={styles.rowBetween}>
                <AppText variant="titleLg" tone="inverse">
                  {vm.activeResult.code}
                </AppText>
                <StatusPill label={applicabilityMeta.label} tone={applicabilityMeta.tone} />
              </View>
              <AppText variant="titleSm" tone="inverse">
                {vm.activeResult.title}
              </AppText>
              <AppText variant="caption" tone="inverseMuted">
                {vm.activeResult.category} • {vm.activeResult.brand}{' '}
                {vm.activeResult.model ?? '(Model-Agnostic)'} • Severity: {vm.activeResult.severity}
              </AppText>
              <AppText variant="body" tone="inverse">
                {vm.activeResult.explanation}
              </AppText>
              <AppText variant="caption" tone="inverseMuted">
                Source: {vm.activeResult.sourceReference} • Reviewed {vm.activeResult.lastReviewedDate}
              </AppText>
            </AppCard>

            {vm.activeResult.manualUrl ? (
              <AppButton
                label="Open Official Manual"
                variant="secondary"
                onPress={vm.handleOpenManual}
              />
            ) : null}

            {(vm.activeResult.possibleCauses ?? []).length > 0 ? (
              <AppCard style={styles.card}>
                <AppText variant="bodyStrong">Possible Causes</AppText>
                {(vm.activeResult.possibleCauses ?? []).map((cause) => (
                  <AppText key={cause} variant="body">
                    • {cause}
                  </AppText>
                ))}
              </AppCard>
            ) : null}

            <AppCard style={styles.card}>
              <AppText variant="bodyStrong" tone="sage">
                Safe Preliminary Checks
              </AppText>
              {(vm.activeResult.safeChecks ?? []).map((step) => (
                <View key={step.id} style={styles.stepRow}>
                  <View style={styles.stepBadge}>
                    <AppText variant="caption" tone="sage">
                      {step.sequence}
                    </AppText>
                  </View>
                  <AppText variant="body" style={styles.stepText}>
                    {step.instruction}
                  </AppText>
                </View>
              ))}
            </AppCard>

            <AppCard variant="copperSoft" style={styles.card}>
              <AppText variant="bodyStrong" tone="copper">
                When to Contact a Qualified Technician
              </AppText>
              <AppText variant="body">{vm.activeResult.escalationGuidance}</AppText>
            </AppCard>

            {vm.savedIssue ? (
              <AppButton
                label={
                  vm.savedIssue.status === 'resolved'
                    ? 'Issue Resolved (Tap to Reopen)'
                    : 'Mark Saved Issue Resolved'
                }
                variant="primary"
                onPress={() => vm.toggleIssueResolved(vm.savedIssue!.id)}
              />
            ) : (
              <AppButton
                label="Save Issue to Appliance Profile"
                variant="obsidian"
                onPress={vm.handleSaveIssue}
              />
            )}

            <View style={styles.actionRow}>
              <View style={styles.flexOne}>
                <AppButton
                  label="Helpful"
                  variant="secondary"
                  onPress={() => vm.handleFeedback(true)}
                />
              </View>
              <View style={styles.flexOne}>
                <AppButton
                  label="Report Outdated"
                  variant="ghost"
                  onPress={() => vm.handleFeedback(false)}
                />
              </View>
            </View>
          </View>
        ) : (
          <AppCard>
            <AppText variant="body" tone="muted">
              No matching published error code found. Check your official appliance manual or
              consult a qualified technician.
            </AppText>
          </AppCard>
        )}
      </ScrollView>

      <FormBottomSheet
        sheetRef={vm.pickerSheetRef}
        title={PICKER_TITLES[vm.pickerField]}
        onClose={vm.closePicker}
        snapPoints={['48%', '72%']}
      >
        {(vm.pickerOptions ?? []).map((opt) => {
          const selected = vm.pickerValue === opt;
          return (
            <Pressable
              key={opt}
              onPress={() => vm.selectPickerValue(opt)}
              style={[styles.pickerOption, selected ? styles.pickerOptionActive : null]}
            >
              <AppText variant="bodyStrong" tone={selected ? 'inverse' : 'default'}>
                {opt}
              </AppText>
              {selected ? (
                <Ionicons name="checkmark" size={18} color={palette.white} />
              ) : null}
            </Pressable>
          );
        })}
      </FormBottomSheet>
    </SafeAreaView>
  );
}
