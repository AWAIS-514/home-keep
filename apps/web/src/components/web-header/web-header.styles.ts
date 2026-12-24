import type { CSSProperties } from 'react';

import { radii, type ThemePalette, webFonts } from '@homekeep/shared';

export function createWebHeaderStyles(palette: ThemePalette) {
  return {
    bar: {
      backgroundColor: palette.sidebar,
      borderBottom: `1px solid ${palette.border}`,
    },
    search: { color: palette.muted },
    searchInput: {
      width: '100%',
      height: 40,
      padding: '0 14px 0 40px',
      border: '1px solid transparent',
      borderRadius: radii.md,
      backgroundColor: palette.surfaceElevated,
      color: palette.ink,
      font: `400 14px/20px ${webFonts.body}`,
    },
  } satisfies Record<string, CSSProperties>;
}
