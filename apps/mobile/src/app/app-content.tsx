import React from 'react';
import { ActivityIndicator, StatusBar, View } from 'react-native';

import { useAppStateStore, useAuthStore } from '@homekeep/shared';
import { usePalette } from '@homekeep/ui';

import { RootNavigator } from '../navigation/RootNavigator';

export function AppContent(): React.JSX.Element {
  const isDarkTheme = useAppStateStore((s) => s.isDarkTheme);
  const isBootstrapped = useAuthStore((s) => s.isBootstrapped);
  const palette = usePalette();

  return (
    <>
      <StatusBar barStyle={isDarkTheme ? 'light-content' : 'dark-content'} />
      {!isBootstrapped ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator color={palette.copper} />
        </View>
      ) : (
        <RootNavigator />
      )}
    </>
  );
}
