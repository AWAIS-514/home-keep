import type { CSSProperties } from 'react';

import { radii, spacing, type ThemePalette, webFonts } from '@homekeep/shared';

const FONT = webFonts.body;

export function createFieldStyles(palette: ThemePalette) {
  return {
    field: { display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 },
    label: { font: `600 13px/18px ${FONT}`, color: palette.ink },
    hint: { font: `400 12px/16px ${FONT}`, color: palette.muted },
    error: { font: `600 12px/16px ${FONT}`, color: palette.danger },
    control: {
      width: '100%',
      minHeight: 44,
      padding: `${spacing.sm}px ${spacing.md}px`,
      borderRadius: radii.md,
      border: `1px solid ${palette.muted}`,
      backgroundColor: palette.surface,
      color: palette.ink,
      font: `400 16px/22px ${FONT}`,
    },
    passwordWrap: {
      position: 'relative',
      display: 'flex',
      alignItems: 'center',
      width: '100%',
    },
    passwordInput: {
      paddingRight: 44,
    },
    passwordToggle: {
      position: 'absolute',
      right: 6,
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: 34,
      height: 34,
      border: 'none',
      background: 'transparent',
      color: palette.muted,
      cursor: 'pointer',
      padding: 0,
    },
    checkboxRow: {
      display: 'flex',
      alignItems: 'center',
      gap: spacing.sm,
      minHeight: 32,
      font: `400 14px/20px ${FONT}`,
      color: palette.ink,
    },
  } satisfies Record<string, CSSProperties>;
}
