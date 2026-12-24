import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Ionicons from 'react-native-vector-icons/Ionicons';

import { AppCard, AppText, SearchBar, StatusPill, usePalette } from '@homekeep/ui';

import type { RootStackParamList } from '../../navigation/types';
import { createScreenStyles } from '../../styles/screen.styles';
import { type UnifiedSearchResult, useGlobalSearch } from './useGlobalSearch';

type Props = NativeStackScreenProps<RootStackParamList, 'GlobalSearch'>;

export function GlobalSearchScreen({ navigation }: Props): React.JSX.Element {
  const palette = usePalette();
  const styles = createScreenStyles(palette);
  const { query, setQuery, results } = useGlobalSearch();

  const openResult = (item: UnifiedSearchResult) => {
    if (item.kind === 'appliance' || item.kind === 'repair') {
      navigation.navigate('ApplianceProfile', { applianceId: item.targetId });
    } else if (item.kind === 'purchase') {
      navigation.navigate('ScanReceipt', { purchaseId: item.targetId });
    } else if (item.kind === 'document') {
      navigation.navigate('Documents');
    } else {
      navigation.navigate('Maintenance');
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <SearchBar
          value={query}
          onChangeText={setQuery}
          placeholder="Search appliances, receipts, docs, repairs, care"
        />

        {results.length === 0 ? (
          <AppCard>
            <AppText variant="caption" tone="muted">
              No matching records found.
            </AppText>
          </AppCard>
        ) : (
          results.map((item) => (
            <Pressable key={item.id} onPress={() => openResult(item)}>
              <AppCard style={styles.compactCard}>
                <View style={styles.rowBetween}>
                  <View style={styles.info}>
                    <AppText variant="bodyStrong">{item.title}</AppText>
                    <AppText variant="caption" tone="muted">
                      {item.subtitle}
                    </AppText>
                  </View>
                  <StatusPill label={item.kind} tone="copper" />
                  <Ionicons name="chevron-forward" size={16} color={palette.muted} />
                </View>
              </AppCard>
            </Pressable>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
