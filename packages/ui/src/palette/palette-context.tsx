import React, { createContext, useContext } from 'react';

import { lightPalette, type ThemePalette } from '@homekeep/shared';

const PaletteContext = createContext<ThemePalette>(lightPalette);

export function PaletteProvider({
  palette,
  children,
}: {
  palette: ThemePalette;
  children: React.ReactNode;
}): React.JSX.Element {
  return <PaletteContext.Provider value={palette}>{children}</PaletteContext.Provider>;
}

export function usePalette(): ThemePalette {
  return useContext(PaletteContext);
}
