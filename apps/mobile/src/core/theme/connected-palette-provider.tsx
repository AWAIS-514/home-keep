import React from 'react';

import { darkPalette, lightPalette, useAppStateStore } from '@homekeep/shared';
import { PaletteProvider } from '@homekeep/ui';

export function ConnectedPaletteProvider({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  const isDarkTheme = useAppStateStore((s) => s.isDarkTheme);
  const palette = isDarkTheme ? darkPalette : lightPalette;
  return <PaletteProvider palette={palette}>{children}</PaletteProvider>;
}
