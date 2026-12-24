import React from 'react';

import { usePalette } from '@homekeep/ui';

/** The HomeKeep roof and H. Sits on a dark square in both themes. */
export function BrandMark({ size = 20 }: { size?: number }): React.JSX.Element {
  const palette = usePalette();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      stroke={palette.obsidianInk}
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M5.5 14 16 6l10.5 8M9.5 14.5v10M22.5 14.5v10M9.5 19.5h13" />
      <circle cx="16" cy="11.5" r="2.2" fill={palette.accent} stroke="none" />
    </svg>
  );
}
