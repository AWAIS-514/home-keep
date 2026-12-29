import React from 'react';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NavigationContainer } from '@react-navigation/native';

import { useAuthStore } from '@homekeep/shared';
import { usePalette } from '@homekeep/ui';

import { FloatingPillDock } from '../components';
import { AdminConsoleScreen } from '../features/admin';
import { ApplianceProfileScreen, ApplianceVaultScreen } from '../features/appliances';
import { SplashAuthScreen } from '../features/auth';
import { MaintenanceScreen } from '../features/care';
import { DashboardScreen } from '../features/dashboard';
import { ErrorDecoderScreen } from '../features/decoder';
import { DocumentsScreen } from '../features/documents';
import { HouseholdScreen } from '../features/household';
import { HubScreen } from '../features/hub';
import { ReceiptsOcrScreen, ScanReceiptScreen } from '../features/purchases';
import { ReportsScreen } from '../features/reports';
import { GlobalSearchScreen } from '../features/search';
import { SettingsScreen } from '../features/settings';
import type { MainTabParamList, RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createMaterialTopTabNavigator<MainTabParamList>();

function MainTabs(): React.JSX.Element {
  return (
    <Tab.Navigator
      tabBarPosition="bottom"
      tabBar={(props) => <FloatingPillDock {...props} />}
      screenOptions={{
        swipeEnabled: false,
        animationEnabled: false,
      }}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="Appliances" component={ApplianceVaultScreen} />
      <Tab.Screen name="Decoder" component={ErrorDecoderScreen} />
      <Tab.Screen name="Purchases" component={ReceiptsOcrScreen} />
      <Tab.Screen name="Hub" component={HubScreen} />
    </Tab.Navigator>
  );
}

export function RootNavigator(): React.JSX.Element {
  const palette = usePalette();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const initialRouteName = isAuthenticated ? 'MainTabs' : 'SplashAuth';

  return (
    <NavigationContainer>
      <Stack.Navigator
        key={initialRouteName}
        initialRouteName={initialRouteName}
        screenOptions={{
          headerStyle: { backgroundColor: palette.surface },
          headerTintColor: palette.ink,
          headerShadowVisible: false,
          gestureEnabled: true,
          headerBackButtonDisplayMode: 'minimal',
        }}
      >
        <Stack.Screen
          name="SplashAuth"
          component={SplashAuthScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} />
        <Stack.Screen
          name="ApplianceProfile"
          component={ApplianceProfileScreen}
          options={{ title: 'Appliance Profile' }}
        />
        <Stack.Screen
          name="ScanReceipt"
          component={ScanReceiptScreen}
          options={{ title: 'Scan Receipt' }}
        />
        <Stack.Screen
          name="GlobalSearch"
          component={GlobalSearchScreen}
          options={{ title: 'Search Vault' }}
        />
        <Stack.Screen
          name="AdminConsole"
          component={AdminConsoleScreen}
          options={{ title: 'Admin & Content' }}
        />
        <Stack.Screen
          name="Maintenance"
          component={MaintenanceScreen}
          options={{ title: 'Care Schedule' }}
        />
        <Stack.Screen
          name="Documents"
          component={DocumentsScreen}
          options={{ title: 'Documents Vault' }}
        />
        <Stack.Screen
          name="Reports"
          component={ReportsScreen}
          options={{ title: 'Spend Analytics' }}
        />
        <Stack.Screen
          name="Household"
          component={HouseholdScreen}
          options={{ title: 'Household & Roles' }}
        />
        <Stack.Screen
          name="Settings"
          component={SettingsScreen}
          options={{ title: 'Settings & Privacy' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
