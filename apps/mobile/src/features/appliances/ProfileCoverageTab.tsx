import React from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { formatShortDate, type ReminderItem } from '@homekeep/shared';
import {
  AppButton,
  AppCard,
  AppText,
  ProgressBar,
  StatusPill,
  usePalette,
} from '@homekeep/ui';

import { createApplianceStyles } from './appliances.styles';
import type { ClaimStatusValue } from './appliances.types';
import type { useApplianceProfile } from './useApplianceProfile';

const CLAIM_STATUSES: readonly ClaimStatusValue[] = ['none', 'submitted', 'approved', 'denied'];
const DURATION_OPTIONS: readonly number[] = [12, 24, 36, 60];
const LEAD_DAY_OPTIONS: readonly number[] = [3, 7, 14, 30];
const CHANNEL_OPTIONS: readonly ReminderItem['channel'][] = ['in_app', 'email'];

export function ProfileCoverageTab({
  vm,
}: {
  vm: ReturnType<typeof useApplianceProfile>;
}): React.JSX.Element {
  const palette = usePalette();
  const styles = createApplianceStyles(palette);
  const appliance = vm.appliance!;

  return (
    <View style={styles.section}>
      <AppCard style={styles.card}>
        <View style={styles.rowBetween}>
          <StatusPill
            label={appliance.warranty?.state ?? 'No Warranty'}
            tone={appliance.warranty?.state === 'expired' ? 'danger' : 'sage'}
          />
          <AppButton
            label={vm.editingWarranty ? 'Cancel' : appliance.warranty ? 'Edit' : '+ Add'}
            variant="secondary"
            onPress={() => vm.setEditingWarranty(!vm.editingWarranty)}
          />
        </View>
        {appliance.warranty ? (
          <View style={styles.section}>
            <AppText variant="bodyStrong">
              {appliance.warranty.provider}{' '}
              {appliance.warranty.isExtended ? '(Extended)' : '(Standard)'}
            </AppText>
            <AppText variant="caption" tone="muted">
              Start {formatShortDate(appliance.warranty.startDate)} • End{' '}
              {formatShortDate(appliance.warranty.endDate)}{' '}
              {appliance.warranty.isEstimatedEnd ? '(Est.)' : '(Confirmed)'}
            </AppText>
            <AppText variant="caption" tone="copper">
              Claim: {appliance.warranty.claimStatus ?? 'none'}
              {appliance.warranty.claimReference
                ? ` • Ref ${appliance.warranty.claimReference}`
                : ''}
            </AppText>
            <ProgressBar
              value={appliance.warranty.state === 'expired' ? 100 : 68}
              tone={appliance.warranty.state === 'expired' ? 'copper' : 'sage'}
            />
          </View>
        ) : (
          <AppText variant="caption" tone="muted">
            Tap + Add to enter standard or extended warranty terms.
          </AppText>
        )}

        {vm.editingWarranty ? (
          <View style={styles.sectionDivider}>
            <View style={styles.wrapRow}>
              <Pressable onPress={() => vm.setWExtended(false)}>
                <StatusPill label="Standard" tone={!vm.wExtended ? 'copper' : 'neutral'} />
              </Pressable>
              <Pressable onPress={() => vm.setWExtended(true)}>
                <StatusPill label="Extended" tone={vm.wExtended ? 'copper' : 'neutral'} />
              </Pressable>
            </View>
            <TextInput
              value={vm.wProvider}
              onChangeText={vm.setWProvider}
              placeholder="Warranty Provider"
              placeholderTextColor={palette.muted}
              style={styles.input}
            />
            <TextInput
              value={vm.wStartDate}
              onChangeText={vm.setWStartDate}
              placeholder="Start YYYY-MM-DD"
              placeholderTextColor={palette.muted}
              style={styles.input}
            />
            <View style={styles.wrapRow}>
              {DURATION_OPTIONS.map((m) => (
                <Pressable key={m} onPress={() => vm.handleApplyWarrantyDuration(m)}>
                  <StatusPill
                    label={`${m}m`}
                    tone={
                      vm.wIsEstimated && vm.wDurationMonths === String(m) ? 'sage' : 'neutral'
                    }
                  />
                </Pressable>
              ))}
            </View>
            <TextInput
              value={vm.wEndDate}
              onChangeText={vm.handleEndDateManualChange}
              placeholder="End YYYY-MM-DD (manual override)"
              placeholderTextColor={palette.muted}
              style={styles.input}
            />
            <TextInput
              value={vm.wTerms}
              onChangeText={vm.setWTerms}
              placeholder="Coverage terms / notes"
              placeholderTextColor={palette.muted}
              style={styles.input}
            />
            <View style={styles.wrapRow}>
              {CLAIM_STATUSES.map((cs) => (
                <Pressable key={cs} onPress={() => vm.setWClaimStatus(cs)}>
                  <StatusPill label={cs} tone={vm.wClaimStatus === cs ? 'copper' : 'neutral'} />
                </Pressable>
              ))}
            </View>
            <TextInput
              value={vm.wClaimRef}
              onChangeText={vm.setWClaimRef}
              placeholder="Claim Reference"
              placeholderTextColor={palette.muted}
              style={styles.input}
            />
            <AppButton label="Save Warranty" variant="obsidian" onPress={vm.handleSaveWarranty} />
          </View>
        ) : null}
      </AppCard>

      <AppCard style={styles.card}>
        <View style={styles.rowBetween}>
          <StatusPill
            label={appliance.returnWindow?.state ?? 'No Return Window'}
            tone={appliance.returnWindow?.state === 'closing_soon' ? 'copper' : 'neutral'}
          />
          <AppButton
            label={vm.editingReturn ? 'Cancel' : appliance.returnWindow ? 'Edit' : '+ Add'}
            variant="secondary"
            onPress={() => vm.setEditingReturn(!vm.editingReturn)}
          />
        </View>
        <AppText variant="bodyStrong">Retailer Return Window (Separate)</AppText>
        {appliance.returnWindow ? (
          <AppText variant="caption" tone="muted">
            Deadline {formatShortDate(appliance.returnWindow.deadlineDate)}
            {appliance.returnWindow.sellerPolicyNote
              ? ` • ${appliance.returnWindow.sellerPolicyNote}`
              : ''}
          </AppText>
        ) : (
          <AppText variant="caption" tone="muted">
            No return deadline tracked separately yet.
          </AppText>
        )}

        {vm.editingReturn ? (
          <View style={styles.sectionDivider}>
            <TextInput
              value={vm.rDeadlineDate}
              onChangeText={vm.setRDeadlineDate}
              placeholder="Deadline YYYY-MM-DD"
              placeholderTextColor={palette.muted}
              style={styles.input}
            />
            <TextInput
              value={vm.rPolicyNote}
              onChangeText={vm.setRPolicyNote}
              placeholder="Seller policy note"
              placeholderTextColor={palette.muted}
              style={styles.input}
            />
            <AppButton
              label="Save Return Window"
              variant="obsidian"
              onPress={vm.handleSaveReturnWindow}
            />
          </View>
        ) : null}
      </AppCard>

      <AppCard style={styles.card}>
        <View style={styles.rowBetween}>
          <AppText variant="bodyStrong">Deadline Reminders</AppText>
          <AppButton
            label="Send Test"
            variant="secondary"
            onPress={() => vm.handleTestReminder(vm.applianceReminders[0]?.id)}
          />
        </View>
        <View style={styles.wrapRow}>
          <Pressable onPress={() => vm.setRemTarget('return_window')}>
            <StatusPill
              label="Return Window"
              tone={vm.remTarget === 'return_window' ? 'copper' : 'neutral'}
            />
          </Pressable>
          <Pressable onPress={() => vm.setRemTarget('warranty')}>
            <StatusPill
              label="Warranty"
              tone={vm.remTarget === 'warranty' ? 'copper' : 'neutral'}
            />
          </Pressable>
        </View>
        <View style={styles.wrapRow}>
          {LEAD_DAY_OPTIONS.map((d) => (
            <Pressable key={d} onPress={() => vm.setRemLeadDays(d)}>
              <StatusPill label={`${d}d`} tone={vm.remLeadDays === d ? 'sage' : 'neutral'} />
            </Pressable>
          ))}
          {CHANNEL_OPTIONS.map((ch) => (
            <Pressable key={ch} onPress={() => vm.setRemChannel(ch)}>
              <StatusPill label={ch} tone={vm.remChannel === ch ? 'sage' : 'neutral'} />
            </Pressable>
          ))}
        </View>
        <AppButton
          label="Schedule Reminder"
          variant="primary"
          onPress={vm.handleScheduleReminder}
        />
        {vm.applianceReminders.map((r) => (
          <View key={r.id} style={styles.sectionDivider}>
            <View style={styles.rowBetween}>
              <AppText variant="caption">{r.title}</AppText>
              <StatusPill
                label={r.sent ? 'Delivered' : `${r.leadDays}d`}
                tone={r.sent ? 'sage' : 'copper'}
              />
            </View>
          </View>
        ))}
      </AppCard>
    </View>
  );
}
