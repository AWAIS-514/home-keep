import React from 'react';
import { Image, Pressable, ScrollView, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import {
  type ApplianceStatus,
  formatCurrency,
  formatShortDate,
  type ReminderItem,
  type RepairStatus,
} from '@homekeep/shared';
import {
  AppButton,
  AppCard,
  AppText,
  ProgressBar,
  SegmentedToggle,
  StatusPill,
  usePalette,
} from '@homekeep/ui';

import type { RootStackParamList } from '../../navigation/types';
import { createApplianceStyles } from './appliances.styles';
import type { ClaimStatusValue, MobileProfileTab } from './appliances.types';
import { useApplianceProfile } from './useApplianceProfile';

type Props = NativeStackScreenProps<RootStackParamList, 'ApplianceProfile'>;

const STATUSES: readonly ApplianceStatus[] = ['active', 'stored', 'sold', 'donated', 'disposed'];
const CLAIM_STATUSES: readonly ClaimStatusValue[] = ['none', 'submitted', 'approved', 'denied'];
const DURATION_OPTIONS: readonly number[] = [12, 24, 36, 60];
const LEAD_DAY_OPTIONS: readonly number[] = [3, 7, 14, 30];
const CHANNEL_OPTIONS: readonly ReminderItem['channel'][] = ['in_app', 'email'];
const REPAIR_STATUSES: readonly RepairStatus[] = [
  'reported',
  'investigating',
  'awaiting_technician',
  'awaiting_parts',
  'repaired',
  'closed',
];

export function ApplianceProfileScreen({ route, navigation }: Props): React.JSX.Element {
  const palette = usePalette();
  const styles = createApplianceStyles(palette);
  const vm = useApplianceProfile(route.params.applianceId);

  if (!vm.appliance) {
    return (
      <View style={[styles.container, styles.scroll]}>
        <AppText variant="body" tone="muted">
          Appliance not found.
        </AppText>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView style={styles.container} contentContainerStyle={styles.scroll}>
      {vm.feedbackMsg ? (
        <AppCard variant="copperSoft">
          <AppText variant="bodyStrong" tone="copper">
            {vm.feedbackMsg}
          </AppText>
        </AppCard>
      ) : null}

      <AppCard style={styles.hero}>
        {vm.appliance.imageUrl ? (
          <Image
            source={{ uri: vm.appliance.imageUrl }}
            style={styles.heroImage}
            resizeMode="cover"
          />
        ) : null}
        <View style={styles.rowBetween}>
          <StatusPill label={vm.appliance.status.toUpperCase()} tone="sage" />
          <AppButton
            label={vm.editingProfile ? 'Cancel Edit' : 'Edit Profile'}
            variant="secondary"
            onPress={() => vm.setEditingProfile(!vm.editingProfile)}
          />
        </View>
        <AppText variant="titleMd">{vm.appliance.name}</AppText>
        <AppText variant="caption" tone="muted">
          {vm.appliance.brand} • {vm.appliance.model} • {vm.appliance.category} •{' '}
          {vm.appliance.roomLocation}
        </AppText>
        {vm.appliance.serialNumber ? (
          <AppText variant="caption" tone="muted">
            Serial: {vm.appliance.serialNumber}
          </AppText>
        ) : null}
        {vm.appliance.installationDate ? (
          <AppText variant="caption" tone="muted">
            Installed: {formatShortDate(vm.appliance.installationDate)}
          </AppText>
        ) : null}

        <View style={styles.sectionDivider}>
          <AppText variant="caption" tone="muted">
            Product Status
          </AppText>
          <View style={styles.wrapRow}>
            {STATUSES.map((st) => (
              <Pressable key={st} onPress={() => vm.updateApplianceStatus(vm.appliance!.id, st)}>
                <StatusPill label={st} tone={vm.appliance?.status === st ? 'copper' : 'neutral'} />
              </Pressable>
            ))}
          </View>
        </View>

        {vm.editingProfile ? (
          <View style={styles.sectionDivider}>
            <AppText variant="bodyStrong">Update Appliance Info</AppText>
            <TextInput
              value={vm.editName}
              onChangeText={vm.setEditName}
              placeholder="Name"
              placeholderTextColor={palette.muted}
              style={styles.input}
            />
            <View style={styles.formRow}>
              <TextInput
                value={vm.editBrand}
                onChangeText={vm.setEditBrand}
                placeholder="Brand"
                placeholderTextColor={palette.muted}
                style={[styles.input, styles.flexOne]}
              />
              <TextInput
                value={vm.editModel}
                onChangeText={vm.setEditModel}
                placeholder="Model"
                placeholderTextColor={palette.muted}
                style={[styles.input, styles.flexOne]}
              />
            </View>
            <View style={styles.formRow}>
              <TextInput
                value={vm.editCategory}
                onChangeText={vm.setEditCategory}
                placeholder="Category"
                placeholderTextColor={palette.muted}
                style={[styles.input, styles.flexOne]}
              />
              <TextInput
                value={vm.editRoom}
                onChangeText={vm.setEditRoom}
                placeholder="Room"
                placeholderTextColor={palette.muted}
                style={[styles.input, styles.flexOne]}
              />
            </View>
            <View style={styles.formRow}>
              <TextInput
                value={vm.editSerial}
                onChangeText={vm.setEditSerial}
                placeholder="Serial"
                placeholderTextColor={palette.muted}
                style={[styles.input, styles.flexOne]}
              />
              <TextInput
                value={vm.editInstallDate}
                onChangeText={vm.setEditInstallDate}
                placeholder="Installed YYYY-MM-DD"
                placeholderTextColor={palette.muted}
                style={[styles.input, styles.flexOne]}
              />
            </View>
            <TextInput
              value={vm.editNotes}
              onChangeText={vm.setEditNotes}
              placeholder="Notes"
              placeholderTextColor={palette.muted}
              style={styles.input}
            />
            <AppButton
              label="Save Profile Changes"
              variant="obsidian"
              onPress={vm.handleSaveProfile}
            />
          </View>
        ) : null}
      </AppCard>

      <SegmentedToggle<MobileProfileTab>
        value={vm.tab}
        onChange={vm.setTab}
        options={[
          { value: 'coverage', label: 'Coverage' },
          { value: 'purchases', label: `Receipts (${vm.appliancePurchases.length})` },
          { value: 'care', label: `Care (${vm.applianceCare.length})` },
          { value: 'docs', label: `Docs (${vm.applianceDocs.length})` },
          { value: 'repairs', label: `Repairs (${vm.applianceRepairs.length})` },
        ]}
      />

      {vm.tab === 'coverage' ? (
        <View style={styles.section}>
          <AppCard style={styles.card}>
            <View style={styles.rowBetween}>
              <StatusPill
                label={vm.appliance.warranty?.state ?? 'No Warranty'}
                tone={vm.appliance.warranty?.state === 'expired' ? 'danger' : 'sage'}
              />
              <AppButton
                label={vm.editingWarranty ? 'Cancel' : vm.appliance.warranty ? 'Edit' : '+ Add'}
                variant="secondary"
                onPress={() => vm.setEditingWarranty(!vm.editingWarranty)}
              />
            </View>
            {vm.appliance.warranty ? (
              <View style={styles.section}>
                <AppText variant="bodyStrong">
                  {vm.appliance.warranty.provider}{' '}
                  {vm.appliance.warranty.isExtended ? '(Extended)' : '(Standard)'}
                </AppText>
                <AppText variant="caption" tone="muted">
                  Start {formatShortDate(vm.appliance.warranty.startDate)} • End{' '}
                  {formatShortDate(vm.appliance.warranty.endDate)}{' '}
                  {vm.appliance.warranty.isEstimatedEnd ? '(Est.)' : '(Confirmed)'}
                </AppText>
                <AppText variant="caption" tone="copper">
                  Claim: {vm.appliance.warranty.claimStatus ?? 'none'}
                  {vm.appliance.warranty.claimReference
                    ? ` • Ref ${vm.appliance.warranty.claimReference}`
                    : ''}
                </AppText>
                <ProgressBar
                  value={vm.appliance.warranty.state === 'expired' ? 100 : 68}
                  tone={vm.appliance.warranty.state === 'expired' ? 'copper' : 'sage'}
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
                <AppButton
                  label="Save Warranty"
                  variant="obsidian"
                  onPress={vm.handleSaveWarranty}
                />
              </View>
            ) : null}
          </AppCard>

          <AppCard style={styles.card}>
            <View style={styles.rowBetween}>
              <StatusPill
                label={vm.appliance.returnWindow?.state ?? 'No Return Window'}
                tone={vm.appliance.returnWindow?.state === 'closing_soon' ? 'copper' : 'neutral'}
              />
              <AppButton
                label={vm.editingReturn ? 'Cancel' : vm.appliance.returnWindow ? 'Edit' : '+ Add'}
                variant="secondary"
                onPress={() => vm.setEditingReturn(!vm.editingReturn)}
              />
            </View>
            <AppText variant="bodyStrong">Retailer Return Window (Separate)</AppText>
            {vm.appliance.returnWindow ? (
              <AppText variant="caption" tone="muted">
                Deadline {formatShortDate(vm.appliance.returnWindow.deadlineDate)}
                {vm.appliance.returnWindow.sellerPolicyNote
                  ? ` • ${vm.appliance.returnWindow.sellerPolicyNote}`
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
      ) : null}

      {vm.tab === 'purchases' ? (
        <View style={styles.section}>
          {vm.appliancePurchases.length === 0 ? (
            <AppCard>
              <AppText variant="caption" tone="muted">
                No purchase records linked yet. Link purchases in the Receipts tab.
              </AppText>
            </AppCard>
          ) : (
            vm.appliancePurchases.map((pur) => (
              <AppCard key={pur.id} style={styles.card}>
                <View style={styles.rowBetween}>
                  <AppText variant="bodyStrong">{pur.productName}</AppText>
                  <AppText variant="bodyStrong" tone="copper">
                    {formatCurrency(pur.price, pur.currency)}
                  </AppText>
                </View>
                <AppText variant="caption" tone="muted">
                  {pur.seller} • {formatShortDate(pur.purchaseDate)}
                  {pur.receiptFileUrl ? ` • ${pur.receiptFileUrl}` : ''}
                </AppText>
              </AppCard>
            ))
          )}
        </View>
      ) : null}

      {vm.tab === 'care' ? (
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
      ) : null}

      {vm.tab === 'docs' ? (
        <View style={styles.section}>
          {vm.applianceDocs.length === 0 ? (
            <AppCard>
              <AppText variant="caption" tone="muted">
                No documents attached yet.
              </AppText>
            </AppCard>
          ) : (
            vm.applianceDocs.map((doc) => (
              <AppCard key={doc.id} style={styles.card}>
                <AppText variant="bodyStrong">{doc.title}</AppText>
                <AppText variant="caption" tone="muted">
                  {doc.isPublicManualLink ? 'Public Manufacturer Manual' : 'Private Uploaded File'}
                </AppText>
              </AppCard>
            ))
          )}
        </View>
      ) : null}

      {vm.tab === 'repairs' ? (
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
                      label={iss.status}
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
              {REPAIR_STATUSES.map((st) => (
                <Pressable key={st} onPress={() => vm.setRepairStatus(st)}>
                  <StatusPill label={st} tone={vm.repairStatus === st ? 'copper' : 'neutral'} />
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
                {REPAIR_STATUSES.map((st) => (
                  <Pressable key={st} onPress={() => vm.updateRepairStatus(rep.id, st)}>
                    <StatusPill label={st} tone={rep.status === st ? 'sage' : 'neutral'} />
                  </Pressable>
                ))}
              </View>
            </AppCard>
          ))}
        </View>
      ) : null}

      <AppButton
        label="Open Error Decoder"
        variant="obsidian"
        onPress={() => navigation.navigate('MainTabs', { screen: 'Decoder' })}
      />
      </ScrollView>
    </SafeAreaView>
  );
}
