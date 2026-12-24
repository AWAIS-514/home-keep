import React from 'react';
import { FlatList, Image, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { MaterialTopTabScreenProps } from '@react-navigation/material-top-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Ionicons from 'react-native-vector-icons/Ionicons';

import { type ApplianceStatus, formatCurrency, formatShortDate } from '@homekeep/shared';
import { AppButton, AppCard, AppText, SearchBar, StatusPill, usePalette } from '@homekeep/ui';

import type { MainTabParamList, RootStackParamList } from '../../navigation/types';
import { AddApplianceSheet } from './AddApplianceSheet';
import { createApplianceStyles } from './appliances.styles';
import { useApplianceVault } from './useApplianceVault';

type Props = CompositeScreenProps<
  MaterialTopTabScreenProps<MainTabParamList, 'Appliances'>,
  NativeStackScreenProps<RootStackParamList>
>;

const STATUS_FILTERS: readonly ('all' | ApplianceStatus)[] = [
  'all',
  'active',
  'stored',
  'sold',
  'donated',
  'disposed',
];

const formatStatusLabel = (status: string): string =>
  status.charAt(0).toUpperCase() + status.slice(1);

export function ApplianceVaultScreen({ navigation }: Props): React.JSX.Element {
  const palette = usePalette();
  const styles = createApplianceStyles(palette);
  const vm = useApplianceVault();

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <AppText variant="titleMd">Appliance Vault</AppText>
          <AppButton label="+ Add Appliance" variant="primary" onPress={vm.openAddSheet} />
        </View>

        <SearchBar
          value={vm.searchQuery}
          onChangeText={vm.setSearchQuery}
          placeholder="Search name, brand, model, or serial"
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScroll}
        >
          {vm.rooms.map((room) => {
            const active = vm.selectedRoom === room;
            return (
              <Pressable
                key={room}
                onPress={() => vm.setSelectedRoom(room)}
                style={[styles.chip, active ? styles.chipActive : null]}
              >
                <AppText variant="caption" tone={active ? 'inverse' : 'muted'}>
                  {room}
                </AppText>
              </Pressable>
            );
          })}
        </ScrollView>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScroll}
        >
          {STATUS_FILTERS.map((st) => (
            <Pressable key={st} onPress={() => vm.setStatusFilter(st)}>
              <StatusPill
                label={formatStatusLabel(st)}
                tone={vm.statusFilter === st ? 'sage' : 'neutral'}
              />
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={vm.filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => {
          const isReturnClosing = item.returnWindow?.state === 'closing_soon';
          const badgeLabel = isReturnClosing
            ? 'Return Closing'
            : item.warranty?.state === 'active'
              ? 'Warranty Active'
              : formatStatusLabel(item.status);
          const badgeTone = isReturnClosing
            ? 'copper'
            : item.warranty?.state === 'active'
              ? 'sage'
              : 'neutral';

          return (
            <Pressable
              onPress={() => navigation.navigate('ApplianceProfile', { applianceId: item.id })}
            >
              <AppCard style={styles.card}>
                <View style={styles.cardTopRow}>
                  {item.imageUrl ? (
                    <Image source={{ uri: item.imageUrl }} style={styles.thumb} resizeMode="cover" />
                  ) : (
                    <View style={styles.thumbFallback}>
                      <Ionicons name="cube-outline" size={24} color={palette.muted} />
                    </View>
                  )}

                  <View style={styles.info}>
                    <View style={styles.cardMetaRow}>
                      <AppText
                        variant="caption"
                        tone="muted"
                        numberOfLines={1}
                        style={styles.cardMetaLabel}
                      >
                        {item.roomLocation}
                      </AppText>
                      <StatusPill label={badgeLabel} tone={badgeTone} />
                    </View>

                    <AppText variant="titleSm" numberOfLines={2}>
                      {item.name}
                    </AppText>

                    <AppText variant="caption" tone="muted" numberOfLines={1}>
                      {item.brand} • {item.model}
                      {item.category.toLowerCase() !== item.roomLocation.toLowerCase()
                        ? ` • ${item.category}`
                        : ''}
                    </AppText>
                  </View>
                </View>

                <View style={styles.cardFooter}>
                  <AppText variant="bodyStrong" tone={item.purchasePrice ? 'copper' : 'muted'}>
                    {item.purchasePrice
                      ? formatCurrency(item.purchasePrice, item.currency)
                      : 'Price not recorded'}
                  </AppText>

                  <View style={styles.cardFooterRight}>
                    <AppText variant="caption" tone="muted">
                      {item.warranty
                        ? `Exp ${formatShortDate(item.warranty.endDate)}`
                        : 'View details'}
                    </AppText>
                    <Ionicons name="chevron-forward" size={16} color={palette.muted} />
                  </View>
                </View>
              </AppCard>
            </Pressable>
          );
        }}
      />

      <AddApplianceSheet vm={vm} />
    </SafeAreaView>
  );
}
