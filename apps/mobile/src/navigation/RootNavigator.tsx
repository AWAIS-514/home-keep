import React from 'react';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NavigationContainer } from '@react-navigation/native';

import { useAuthStore } from '@homekeep/shared';
import { usePalette } from '@homekeep/ui';

import { FloatingPillDock } from '../components';
import { OnboardingScreen } from '../features/account';
import { ApplianceVaultScreen } from '../features/appliances';
import { SplashAuthScreen, VerifyEmailScreen } from '../features/auth';
import { DashboardScreen } from '../features/dashboard';
import { ErrorDecoderScreen } from '../features/decoder';
import { HubScreen } from '../features/hub';
import { ReceiptsOcrScreen } from '../features/purchases';
import { TITLED_ROOT_SCREENS } from './root-screens';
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
  const user = useAuthStore((s) => s.user);

  let initialRouteName: keyof RootStackParamList = 'SplashAuth';
  if (isAuthenticated && user) {
    if (!user.emailVerified) {
      initialRouteName = 'VerifyEmail';
    } else if (!user.onboarded) {
      initialRouteName = 'Onboarding';
    } else {
      initialRouteName = 'MainTabs';
    }
  }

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
        <Stack.Group screenOptions={{ headerShown: false }}>
          <Stack.Screen name="SplashAuth" component={SplashAuthScreen} />
          <Stack.Screen name="VerifyEmail" component={VerifyEmailScreen} />
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
          <Stack.Screen name="MainTabs" component={MainTabs} />
        </Stack.Group>
        {(Object.keys(TITLED_ROOT_SCREENS) as (keyof typeof TITLED_ROOT_SCREENS)[]).map((name) => {
          const { component, title } = TITLED_ROOT_SCREENS[name];
          return (
        <Stack.Screen
              key={name}
              name={name}
              component={component as React.ComponentType<{}>}
              options={{ title }}
            />
          );
        })}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
