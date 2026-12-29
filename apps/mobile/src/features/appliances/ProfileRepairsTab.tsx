import React from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { MOBILE_REPAIR_STATUSES, REPAIR_STATUS_LABELS } from '@homekeep/features/native';
import { formatCurrency, formatShortDate } from '@homekeep/shared';
import { AppButton, AppCard, AppText, StatusPill, usePalette } from '@homekeep/ui';

import { createApplianceStyles } from './appliances.styles';
import type { useApplianceProfile } from './useApplianceProfile';

export function ProfileRepairsTab({
  vm,
}: {
  vm: ReturnType<typeof useApplianceProfile>;
}): React.JSX.Element {
  const palette = usePalette();
  const styles = createApplianceStyles(palette);

  return (
    <View style={styles.section}>
      <AppCard style={styles.card}>
        <AppText variant="bodyStrong">Log Troubleshooting Issue</AppText>
        <TextInput
          value={vm.issueSymptoms}
          onChangeText={vm.setIssueSymptoms}
          placeholder="Symptoms or error code"
          placeholderTextColor={palette.muted}
          style={styles.input}
        />
        <AppButton label="Save Issue" variant="secondary" onPress={vm.handleAddIssue} />
        {vm.applianceIssues.map((iss) => (
          <View key={iss.id} style={styles.sectionDivider}>
            <View style={styles.rowBetween}>
              <View style={styles.info}>
                <AppText variant="body">{iss.symptoms}</AppText>
                <AppText variant="caption" tone="muted">
                  {formatShortDate(iss.reportedDate)}
                </AppText>
              </View>
              <Pressable onPress={() => vm.toggleIssueResolved(iss.id)}>
                <StatusPill
                  label={iss.status === 'resolved' ? 'Solved' : 'Open'}
                  tone={iss.status === 'resolved' ? 'sage' : 'copper'}
                />
              </Pressable>
            </View>
          </View>
        ))}
      </AppCard>

      <AppCard style={styles.card}>
        <AppText variant="bodyStrong">Log Repair</AppText>
        <View style={styles.formRow}>
          <TextInput
            value={vm.techName}
            onChangeText={vm.setTechName}
            placeholder="Technician / Provider"
            placeholderTextColor={palette.muted}
            style={[styles.input, styles.flexOne]}
          />
          <TextInput
            value={vm.techContact}
            onChangeText={vm.setTechContact}
            placeholder="Contact phone/email"
            placeholderTextColor={palette.muted}
            style={[styles.input, styles.flexOne]}
          />
        </View>
        <TextInput
          value={vm.diagnosis}
          onChangeText={vm.setDiagnosis}
          placeholder="Problem & diagnosis"
          placeholderTextColor={palette.muted}
          style={styles.input}
        />
        <View style={styles.formRow}>
          <TextInput
            value={vm.labourCost}
            onChangeText={vm.setLabourCost}
            placeholder="Labour cost"
            keyboardType="decimal-pad"
            placeholderTextColor={palette.muted}
            style={[styles.input, styles.flexOne]}
          />
          <TextInput
            value={vm.partsCost}
            onChangeText={vm.setPartsCost}
            placeholder="Parts cost"
            keyboardType="decimal-pad"
            placeholderTextColor={palette.muted}
            style={[styles.input, styles.flexOne]}
          />
        </View>
        <TextInput
          value={vm.replacedParts}
          onChangeText={vm.setReplacedParts}
          placeholder="Replaced parts (comma-separated)"
          placeholderTextColor={palette.muted}
          style={styles.input}
        />
        <View style={styles.wrapRow}>
          {MOBILE_REPAIR_STATUSES.map((st) => (
            <Pressable key={st} onPress={() => vm.setRepairStatus(st)}>
              <StatusPill
                label={REPAIR_STATUS_LABELS[st]}
                tone={vm.repairStatus === st ? 'copper' : 'neutral'}
              />
            </Pressable>
          ))}
        </View>
        <AppButton label="Save Repair" variant="obsidian" onPress={vm.handleAddRepair} />
      </AppCard>

      {vm.applianceRepairs.map((rep) => (
        <AppCard key={rep.id} style={styles.card}>
          <View style={styles.rowBetween}>
            <AppText variant="bodyStrong">{rep.diagnosis}</AppText>
            <AppText variant="bodyStrong" tone="copper">
              {formatCurrency(rep.totalCost, rep.currency)}
            </AppText>
          </View>
          <AppText variant="caption" tone="muted">
            {rep.technicianName}
            {rep.technicianContact ? ` (${rep.technicianContact})` : ''} •{' '}
            {formatShortDate(rep.visitDate)}
          </AppText>
          <AppText variant="caption" tone="muted">
            Labour: {formatCurrency(rep.labourCost, rep.currency)} • Parts:{' '}
            {formatCurrency(rep.partsCost, rep.currency)}
            {rep.replacedComponents.length
              ? ` • Replaced: ${rep.replacedComponents.join(', ')}`
              : ''}
          </AppText>
          <View style={styles.wrapRow}>
            {MOBILE_REPAIR_STATUSES.map((st) => (
              <Pressable key={st} onPress={() => vm.updateRepairStatus(rep.id, st)}>
                <StatusPill
                  label={REPAIR_STATUS_LABELS[st]}
                  tone={rep.status === st ? 'sage' : 'neutral'}
                />
              </Pressable>
            ))}
          </View>
        </AppCard>
      ))}
    </View>
  );
}
