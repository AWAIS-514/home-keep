import React from 'react';
import { FlatList, Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { MaterialTopTabScreenProps } from '@react-navigation/material-top-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Ionicons from 'react-native-vector-icons/Ionicons';

import { formatCurrency, formatShortDate } from '@homekeep/shared';
import {
  AppButton,
  AppCard,
  AppText,
  SearchBar,
  StatusPill,
  usePalette,
} from '@homekeep/ui';

import type {
  MainTabParamList,
  RootStackParamList,
} from '../../navigation/types';
import { createPurchasesStyles } from './purchases.styles';
import { useReceiptsList } from './useReceiptsList';

type Props = CompositeScreenProps<
  MaterialTopTabScreenProps<MainTabParamList, 'Purchases'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function ReceiptsOcrScreen({ navigation }: Props): React.JSX.Element {
  const palette = usePalette();
  const styles = createPurchasesStyles(palette);
  const vm = useReceiptsList();

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <View style={styles.rowBetween}>
          <AppText variant="titleMd">Receipts</AppText>
          <AppButton
            label="+ Scan Receipt"
            variant="primary"
            onPress={() => navigation.navigate('ScanReceipt')}
          />
        </View>

        <SearchBar
          value={vm.searchQuery}
          onChangeText={vm.setSearchQuery}
          placeholder="Search receipt, product, or seller"
        />

        <View style={styles.rowBetween}>
          <View style={styles.filterChipGroup}>
            <Pressable onPress={() => vm.setFilterMode('all')}>
              <StatusPill
                label="All"
                tone={vm.filterMode === 'all' ? 'sage' : 'neutral'}
              />
            </Pressable>
            <Pressable onPress={() => vm.setFilterMode('active')}>
              <StatusPill
                label="Active"
                tone={vm.filterMode === 'active' ? 'sage' : 'neutral'}
              />
            </Pressable>
            <Pressable onPress={() => vm.setFilterMode('archived')}>
              <StatusPill
                label="Archived"
                tone={vm.filterMode === 'archived' ? 'sage' : 'neutral'}
              />
            </Pressable>
          </View>

          <Pressable
            onPress={() =>
              vm.setSortBy(vm.sortBy === 'newest' ? 'highest' : 'newest')
            }
            style={styles.filterChipGroup}
          >
            <Ionicons
              name="swap-vertical-outline"
              size={14}
              color={palette.copper}
            />
            <StatusPill
              label={vm.sortBy === 'newest' ? 'Newest' : 'Highest Price'}
              tone="copper"
            />
          </Pressable>
        </View>
      </View>

      <FlatList
        data={vm.visiblePurchases}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <AppCard style={styles.purchaseCard}>
            <View style={styles.rowBetween}>
              <AppText variant="bodyStrong">{item.productName}</AppText>
              <AppText variant="bodyStrong" tone="copper">
                {formatCurrency(item.price, item.currency)}
              </AppText>
            </View>
            <AppText variant="caption" tone="muted">
              {item.seller} • {formatShortDate(item.purchaseDate)}
              {item.receiptFileUrl ? ` • ${item.receiptFileUrl}` : ''}
            </AppText>
            <View style={styles.rowBetween}>
              <StatusPill
                label={
                  item.linkedApplianceIds.length
                    ? `${item.linkedApplianceIds.length} Linked`
                    : 'Unlinked'
                }
                tone={item.linkedApplianceIds.length ? 'sage' : 'neutral'}
              />
              <View style={styles.cardActions}>
                <AppButton
                  label="Edit"
                  variant="secondary"
                  onPress={() =>
                    navigation.navigate('ScanReceipt', { purchaseId: item.id })
                  }
                />
                {!item.archived ? (
                  <AppButton
                    label="Archive"
                    variant="secondary"
                    onPress={() => vm.archivePurchase(item.id)}
                  />
                ) : null}
              </View>
            </View>
          </AppCard>
        )}
      />
    </SafeAreaView>
  );
}
