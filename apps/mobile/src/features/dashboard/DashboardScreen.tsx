import React from 'react';
import { Image, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { MaterialTopTabScreenProps } from '@react-navigation/material-top-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Svg, { Circle } from 'react-native-svg';

import { formatCurrency, formatShortDate } from '@homekeep/shared';
import { AppButton, AppCard, AppText, StatusPill, usePalette } from '@homekeep/ui';

import type { MainTabParamList, RootStackParamList } from '../../navigation/types';
import { createDashboardStyles } from './dashboard.styles';
import { useDashboard } from './useDashboard';

type Props = CompositeScreenProps<
  MaterialTopTabScreenProps<MainTabParamList, 'Dashboard'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function DashboardScreen({ navigation }: Props): React.JSX.Element {
  const palette = usePalette();
  const styles = createDashboardStyles(palette);
  const vm = useDashboard();

  const openActivityTarget = (targetPath: string) => {
    if (targetPath.startsWith('/appliances/')) {
      const id = targetPath.split('/')[2];
      if (id) {
        navigation.navigate('ApplianceProfile', { applianceId: id });
        return;
      }
    }
    if (targetPath === '/receipts' || targetPath.startsWith('/purchases/')) {
      navigation.navigate('Purchases');
      return;
    }
    if (targetPath === '/appliances') {
      navigation.navigate('Appliances');
      return;
    }
    if (targetPath === '/decoder') {
      navigation.navigate('Decoder');
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Pressable onPress={() => navigation.navigate('Household')}>
              <AppText variant="caption" tone="muted">
                {vm.householdName} ›
              </AppText>
            </Pressable>
            <AppText variant="titleMd">Good evening, {vm.firstName}</AppText>
          </View>
          <View style={styles.heroPills}>
            <Pressable
              onPress={() => navigation.navigate('GlobalSearch')}
              style={styles.settingsBtn}
            >
              <Ionicons name="search-outline" size={18} color={palette.ink} />
            </Pressable>
            <Pressable
              onPress={() => navigation.navigate('Settings')}
              style={styles.settingsBtn}
            >
              <Ionicons name="settings-outline" size={18} color={palette.ink} />
            </Pressable>
          </View>
        </View>

        <AppCard variant="obsidian" style={styles.heroCard}>
          <View style={styles.heroRow}>
            <View style={styles.heroLeft}>
              <AppText variant="caption" tone="inverseMuted">
                Protected Home Value
              </AppText>
              <AppText variant="titleLg" tone="inverse">
                {formatCurrency(vm.summary.grandTotal, vm.summary.currency)}
              </AppText>
              <View style={styles.heroPills}>
                <StatusPill label={`${vm.activeWarranties} Warranties`} tone="sage" />
                <StatusPill label={`${vm.appliancesCount} Appliances`} tone="neutral" />
              </View>
            </View>

            <Pressable
              onPress={() => navigation.navigate('Maintenance')}
              style={styles.ringWrapper}
            >
              <Svg width={76} height={76} viewBox="0 0 76 76">
                <Circle
                  cx={38}
                  cy={38}
                  r={30}
                  stroke={palette.obsidianRingTrack}
                  strokeWidth={6}
                  fill="none"
                />
                <Circle
                  cx={38}
                  cy={38}
                  r={30}
                  stroke={palette.copper}
                  strokeWidth={6}
                  strokeDasharray={vm.circumference}
                  strokeDashoffset={vm.dashOffset}
                  strokeLinecap="round"
                  rotation={-90}
                  origin="38, 38"
                  fill="none"
                />
              </Svg>
              <View style={styles.ringLabel}>
                <AppText variant="bodyStrong" tone="inverse">
                  {vm.carePct}%
                </AppText>
                <AppText variant="caption" tone="inverseMuted">
                  Care
                </AppText>
              </View>
            </Pressable>
          </View>
        </AppCard>

        {vm.reminderNotice ? (
          <AppCard variant="copperSoft">
            <AppText variant="bodyStrong" tone="copper">
              {vm.reminderNotice}
            </AppText>
          </AppCard>
        ) : null}

        <View style={styles.kpiGrid}>
          <AppCard style={styles.kpiCard}>
            <AppText variant="caption" tone="muted">
              Deadlines
            </AppText>
            <AppText variant="titleSm" tone="copper">
              {vm.upcomingDeadlinesCount}
            </AppText>
          </AppCard>
          <AppCard style={styles.kpiCard}>
            <AppText variant="caption" tone="muted">
              Pending Repairs
            </AppText>
            <AppText variant="titleSm">{vm.pendingRepairsCount}</AppText>
          </AppCard>
          <AppCard style={styles.kpiCard}>
            <AppText variant="caption" tone="muted">
              Upcoming Care
            </AppText>
            <AppText variant="titleSm" tone="sage">
              {vm.upcomingCareCount}
            </AppText>
          </AppCard>
          <AppCard style={styles.kpiCard}>
            <AppText variant="caption" tone="muted">
              Active Coverage
            </AppText>
            <AppText variant="titleSm">{vm.activeWarranties}</AppText>
          </AppCard>
        </View>

        {vm.closingReturn?.returnWindow ? (
          <Pressable
            onPress={() =>
              navigation.navigate('ApplianceProfile', { applianceId: vm.closingReturn!.id })
            }
          >
            <AppCard style={styles.returnBanner}>
              <View style={styles.returnText}>
                <AppText variant="bodyStrong">{vm.closingReturn.name} Return Window</AppText>
                <AppText variant="caption" tone="muted">
                  Tracked separately • {formatShortDate(vm.closingReturn.returnWindow.deadlineDate)}
                </AppText>
              </View>
              <StatusPill label={`${vm.closingDays}d left`} tone="copper" />
            </AppCard>
          </Pressable>
        ) : null}

        <View style={styles.bentoRow}>
          {vm.spotlight ? (
            <Pressable
              style={styles.bentoLeft}
              onPress={() =>
                navigation.navigate('ApplianceProfile', { applianceId: vm.spotlight.id })
              }
            >
              <AppCard style={styles.bentoCard}>
                {vm.spotlight.imageUrl ? (
                  <Image
                    source={{ uri: vm.spotlight.imageUrl }}
                    style={styles.spotlightImage}
                    resizeMode="cover"
                  />
                ) : null}
                <View style={styles.bentoBody}>
                  <AppText variant="caption" tone="copper">
                    {vm.spotlight.model}
                  </AppText>
                  <AppText variant="titleSm" numberOfLines={2}>
                    {vm.spotlight.name}
                  </AppText>
                  <AppText variant="caption" tone="muted">
                    {vm.spotlight.roomLocation}
                  </AppText>
                </View>
              </AppCard>
            </Pressable>
          ) : null}

          <View style={styles.bentoRight}>
            <Pressable onPress={() => navigation.navigate('ScanReceipt')} style={styles.flexOne}>
              <AppCard style={styles.copperActionCard}>
                <Ionicons name="camera-outline" size={20} color={palette.white} />
                <AppText variant="titleSm" tone="inverse">
                  Scan Receipt
                </AppText>
              </AppCard>
            </Pressable>
            <Pressable onPress={() => navigation.navigate('Decoder')} style={styles.flexOne}>
              <AppCard style={styles.actionCard}>
                <Ionicons name="search-outline" size={20} color={palette.copper} />
                <AppText variant="titleSm">Error Decoder</AppText>
              </AppCard>
            </Pressable>
          </View>
        </View>

        {vm.alertsEnabled ? (
          <AppCard style={styles.sectionCard}>
            <View style={styles.sectionHeaderRow}>
              <AppText variant="bodyStrong">Alerts & Reminders</AppText>
              <AppButton label="Send Test" variant="secondary" onPress={vm.handleTestReminder} />
            </View>
            {vm.reminders.map((rem) => (
              <Pressable
                key={rem.id}
                style={styles.listRow}
                onPress={() => {
                  if (rem.applianceId) {
                    navigation.navigate('ApplianceProfile', { applianceId: rem.applianceId });
                  }
                }}
              >
                <View style={styles.listRowLeft}>
                  <AppText variant="body">{rem.title}</AppText>
                  <AppText variant="caption" tone="muted">
                    Due {formatShortDate(rem.targetDate)} • {rem.leadDays}d notice ({rem.channel})
                  </AppText>
                </View>
                <StatusPill
                  label={rem.sent ? 'Delivered' : 'Scheduled'}
                  tone={rem.sent ? 'sage' : 'copper'}
                />
              </Pressable>
            ))}
          </AppCard>
        ) : (
          <AppCard style={styles.sectionCard}>
            <AppText variant="bodyStrong">In-App Alerts Paused</AppText>
            <AppText variant="caption" tone="muted">
              Enable In-App notifications in Settings to see upcoming deadline reminders.
            </AppText>
          </AppCard>
        )}

        <AppCard style={styles.sectionCard}>
          <AppText variant="bodyStrong">Recent Activity</AppText>
          {vm.activities.map((act) => (
            <Pressable
              key={act.id}
              style={styles.listRow}
              onPress={() => openActivityTarget(act.targetPath)}
            >
              <View style={styles.listRowLeft}>
                <AppText variant="body">{act.label}</AppText>
                <AppText variant="caption" tone="muted">
                  {formatShortDate(act.timestamp)}
                </AppText>
              </View>
              <Ionicons name="chevron-forward" size={16} color={palette.muted} />
            </Pressable>
          ))}
        </AppCard>
      </ScrollView>
    </SafeAreaView>
  );
}
