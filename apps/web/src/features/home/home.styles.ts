import type { CSSProperties } from 'react';

import { radii, spacing, type ThemePalette, webFonts } from '@homekeep/shared';

export function createHomeViewStyles(palette: ThemePalette) {
  return {
    applianceRow: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(min(240px, 100%), 1fr))',
      alignItems: 'center',
      gap: `${spacing.md}px ${spacing.xxl}px`,
      padding: `${spacing.lg}px ${spacing.xl}px`,
      borderRadius: 0,
    },
    divider: { borderTop: `1px solid ${palette.border}` },
    decoderForm: { display: 'flex', gap: spacing.sm },
    decoderInput: {
      flex: 1,
      minWidth: 0,
      padding: `${spacing.sm}px ${spacing.md}px`,
      borderRadius: radii.md,
      border: `1px solid ${palette.obsidianMuted}`,
      backgroundColor: 'rgba(255, 255, 255, 0.08)',
      color: palette.obsidianInk,
      font: `500 14px/20px ${webFonts.mono}`,
    },
    decoderExample: {
      padding: '4px 8px',
      borderRadius: 6,
      backgroundColor: 'rgba(255, 255, 255, 0.10)',
    },
  } satisfies Record<string, CSSProperties>;
}
