import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { MaterialTopTabScreenProps } from '@react-navigation/material-top-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Ionicons from 'react-native-vector-icons/Ionicons';

import { AppCard, AppText, usePalette } from '@homekeep/ui';

import type { MainTabParamList, RootStackParamList } from '../../navigation/types';
import { createScreenStyles } from '../../styles/screen.styles';

type Props = CompositeScreenProps<
  MaterialTopTabScreenProps<MainTabParamList, 'Hub'>,
  NativeStackScreenProps<RootStackParamList>
>;

const HUB_ITEMS: readonly {
  route: 'GlobalSearch' | 'Maintenance' | 'Documents' | 'Reports' | 'Household' | 'Settings' | 'AdminConsole';
  icon: string;
  title: string;
  subtitle: string;
}[] = [
  {
    route: 'GlobalSearch',
    icon: 'search-outline',
    title: 'Global Search',
    subtitle: 'Search appliances, receipts, docs & care',
  },
  {
    route: 'Maintenance',
    icon: 'calendar-outline',
    title: 'Care Schedule',
    subtitle: 'Recurring maintenance & reminders',
  },
  {
    route: 'Documents',
    icon: 'folder-open-outline',
    title: 'Documents Vault',
    subtitle: 'Receipts, certificates & manuals',
  },
  {
    route: 'Reports',
    icon: 'bar-chart-outline',
    title: 'Spend Analytics',
    subtitle: 'Ownership costs & CSV export',
  },
  {
    route: 'Household',
    icon: 'people-outline',
    title: 'Household & Roles',
    subtitle: 'Owner, Admin & Member access',
  },
  {
    route: 'Settings',
    icon: 'settings-outline',
    title: 'Settings & Privacy',
    subtitle: 'Profile, notifications, theme & account',
  },
  {
    route: 'AdminConsole',
    icon: 'shield-checkmark-outline',
    title: 'Admin & Content Console',
    subtitle: 'Catalog, error KB publishing & audit logs',
  },
];

export function HubScreen({ navigation }: Props): React.JSX.Element {
  const palette = usePalette();
  const styles = createScreenStyles(palette);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.scrollWithDock} showsVerticalScrollIndicator={false}>
        <AppText variant="titleMd">Workspace Hub</AppText>
        {HUB_ITEMS.map((item) => (
          <Pressable key={item.route} onPress={() => navigation.navigate(item.route)}>
            <AppCard style={styles.compactCard}>
              <View style={styles.hubRow}>
                <View style={styles.hubIconBadge}>
                  <Ionicons name={item.icon} size={20} color={palette.copper} />
                </View>
                <View style={styles.info}>
                  <AppText variant="bodyStrong">{item.title}</AppText>
                  <AppText variant="caption" tone="muted">
                    {item.subtitle}
                  </AppText>
                </View>
                <Ionicons name="chevron-forward" size={18} color={palette.muted} />
              </View>
            </AppCard>
          </Pressable>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
