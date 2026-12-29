import React from 'react';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ConnectedPaletteProvider } from '../core/theme';

export function AppProviders({ children }: { children: React.ReactNode }): React.JSX.Element {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ConnectedPaletteProvider>
          <BottomSheetModalProvider>{children}</BottomSheetModalProvider>
        </ConnectedPaletteProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
