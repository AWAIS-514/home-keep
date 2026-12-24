import { darkPalette, lightPalette, type ThemePalette, useAppStateStore } from '@homekeep/shared';

export function usePalette(): ThemePalette {
  const isDarkTheme = useAppStateStore((state) => state.isDarkTheme);
  return isDarkTheme ? darkPalette : lightPalette;
}
