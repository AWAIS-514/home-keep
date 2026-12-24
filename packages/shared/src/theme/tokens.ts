export interface ThemePalette {
  bg: string;
  surface: string;
  surfaceElevated: string;
  border: string;
  ink: string;
  muted: string;
  copper: string;
  /** Button background: dark enough for light text (WCAG AA). */
  copperFill: string;
  copperSoft: string;
  /** Bright brand accent for marks, lines and focus. Too light to carry small text. */
  accent: string;
  /** Web button background: brighter than copperFill and still WCAG AA with white text. */
  accentFill: string;
  /** Web side navigation and top bar. */
  sidebar: string;
  sage: string;
  sageSoft: string;
  danger: string;
  dangerSoft: string;
  obsidian: string;
  obsidianInk: string;
  obsidianMuted: string;
  obsidianBorder: string;
  obsidianRingTrack: string;
  dockBg: string;
  dockBorder: string;
  dockInactiveInk: string;
  white: string;
  shadow: string;
}

export const lightPalette: ThemePalette = {
  bg: '#F3F0EA',
  surface: '#FFFFFF',
  surfaceElevated: '#E9E5DD',
  border: '#E2DDD3',
  ink: '#141311',
  muted: '#5F5A52',
  copper: '#CF4A1B',
  copperFill: '#CF4A1B',
  copperSoft: 'rgba(232, 93, 42, 0.12)',
  accent: '#E85D2A',
  accentFill: '#CF4A1B',
  sidebar: '#FAF8F4',
  sage: '#1F7A5A',
  sageSoft: 'rgba(31, 122, 90, 0.12)',
  danger: '#DC2626',
  dangerSoft: 'rgba(220, 38, 38, 0.12)',
  obsidian: '#141311',
  obsidianInk: '#F5F3EF',
  obsidianMuted: 'rgba(245, 243, 239, 0.72)',
  obsidianBorder: 'rgba(255, 255, 255, 0.09)',
  obsidianRingTrack: 'rgba(255, 255, 255, 0.14)',
  dockBg: 'rgba(20, 19, 17, 0.94)',
  dockBorder: 'rgba(255, 255, 255, 0.12)',
  dockInactiveInk: 'rgba(245, 243, 239, 0.62)',
  white: '#FFFFFF',
  shadow: '#000000',
};

export const darkPalette: ThemePalette = {
  bg: '#0D0D0F',
  surface: '#161619',
  surfaceElevated: '#222228',
  border: '#2A2A32',
  ink: '#F6F4EF',
  muted: '#9C978E',
  copper: '#FF6B35',
  copperFill: '#BF4317',
  copperSoft: 'rgba(255, 107, 53, 0.16)',
  accent: '#FF6B35',
  accentFill: '#CF4A1B',
  sidebar: '#121215',
  sage: '#34D399',
  sageSoft: 'rgba(52, 211, 153, 0.14)',
  danger: '#F87171',
  dangerSoft: 'rgba(248, 113, 113, 0.16)',
  obsidian: '#1B1A18',
  obsidianInk: '#F6F4EF',
  obsidianMuted: 'rgba(246, 244, 239, 0.72)',
  obsidianBorder: 'rgba(255, 255, 255, 0.10)',
  obsidianRingTrack: 'rgba(255, 255, 255, 0.14)',
  dockBg: 'rgba(26, 26, 32, 0.95)',
  dockBorder: 'rgba(255, 255, 255, 0.14)',
  dockInactiveInk: 'rgba(245, 243, 239, 0.62)',
  white: '#FFFFFF',
  shadow: '#000000',
};

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 28,
  full: 9999,
} as const;

export const typography = {
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '500' as const },
  body: { fontSize: 14, lineHeight: 20, fontWeight: '400' as const },
  bodyStrong: { fontSize: 14, lineHeight: 20, fontWeight: '600' as const },
  titleSm: { fontSize: 16, lineHeight: 22, fontWeight: '700' as const },
  titleMd: { fontSize: 20, lineHeight: 26, fontWeight: '700' as const },
  titleLg: { fontSize: 28, lineHeight: 34, fontWeight: '700' as const },
  /** Model numbers, dates and other data. */
  mono: { fontSize: 12, lineHeight: 16, fontWeight: '500' as const },
  /** Small label above a title. */
  eyebrow: {
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '600' as const,
    letterSpacing: 1.1,
    textTransform: 'uppercase' as const,
  },
} as const;

/** Loaded by apps/web/index.html. The mobile app keeps the system font. */
export const webFonts = {
  body: 'Inter, system-ui, sans-serif',
  display: "'Plus Jakarta Sans', Inter, system-ui, sans-serif",
  mono: "'JetBrains Mono', ui-monospace, monospace",
} as const;
