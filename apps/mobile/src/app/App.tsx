import React from 'react';
import { StatusBar } from 'react-native';

import { useAppStateStore } from '@homekeep/shared';

import { RootNavigator } from '../navigation/RootNavigator';
import { AppProviders } from './AppProviders';

export function App(): React.JSX.Element {
  const isDarkTheme = useAppStateStore((s) => s.isDarkTheme);

  return (
    <AppProviders>
      <StatusBar barStyle={isDarkTheme ? 'light-content' : 'dark-content'} />
      <RootNavigator />
    </AppProviders>
  );
}
