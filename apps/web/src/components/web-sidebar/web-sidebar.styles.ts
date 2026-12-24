import type { CSSProperties } from 'react';

import { radii, spacing, type ThemePalette, webFonts } from '@homekeep/shared';

export function createWebSidebarStyles(palette: ThemePalette) {
  const avatar: CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    font: `700 12px/16px ${webFonts.mono}`,
  };
  return {
    sidebar: {
      backgroundColor: palette.sidebar,
      borderRight: `1px solid ${palette.border}`,
      color: palette.ink,
      // Used by the hover rule of the style sheet.
      ['--hk-hover' as string]: palette.surfaceElevated,
    },
    brandBar: { borderBottom: `1px solid ${palette.border}` },
    brandLink: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm + 2 },
    brandMark: {
      ...avatar,
      width: 36,
      height: 36,
      borderRadius: radii.md,
      backgroundColor: palette.obsidian,
      border: `1px solid ${palette.obsidianBorder}`,
    },
    household: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm + 2,
      padding: spacing.sm + 2,
      backgroundColor: palette.surfaceElevated,
    },
    householdMark: {
      ...avatar,
      width: 32,
      height: 32,
      borderRadius: radii.sm,
      backgroundColor: palette.accentFill,
      color: palette.white,
    },
    navLink: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm + 2,
      padding: '9px 12px',
      color: palette.muted,
      font: `500 14px/20px ${webFonts.body}`,
    },
    navLinkActive: { backgroundColor: palette.copperSoft, color: palette.copper, fontWeight: 600 },
    userBar: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm + 2,
      padding: spacing.lg,
      borderRadius: 0,
      borderTop: `1px solid ${palette.border}`,
    },
    userMark: {
      ...avatar,
      width: 32,
      height: 32,
      borderRadius: radii.full,
      backgroundColor: palette.obsidian,
      color: palette.obsidianInk,
    },
    twoLines: { display: 'flex', flexDirection: 'column', minWidth: 0 },
  } satisfies Record<string, CSSProperties>;
}
