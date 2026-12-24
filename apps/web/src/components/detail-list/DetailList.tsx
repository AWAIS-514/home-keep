import React from 'react';

import { spacing, webFonts } from '@homekeep/shared';
import { usePalette } from '@homekeep/ui';

/** Label and value pairs. Rows without a value are left out. */
export function DetailList({
  rows,
}: {
  rows: readonly (readonly [label: string, value: React.ReactNode])[];
}): React.JSX.Element {
  const palette = usePalette();
  return (
    <dl
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(200px, 100%), 1fr))',
        gap: spacing.lg,
        margin: 0,
        font: `400 14px/20px ${webFonts.body}`,
        color: palette.ink,
      }}
    >
      {rows
        .filter(([, value]) => value !== undefined && value !== '')
        .map(([label, value]) => (
          <div key={label} style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
            <dt style={{ color: palette.muted, fontSize: 13 }}>{label}</dt>
            <dd style={{ margin: 0, fontWeight: 600 }}>{value}</dd>
          </div>
        ))}
    </dl>
  );
}
