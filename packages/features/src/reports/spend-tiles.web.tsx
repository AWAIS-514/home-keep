import React from 'react';

import { formatCurrency, type SpendTotals } from '@homekeep/shared';
import { AppCard, AppText, usePalette } from '@homekeep/ui';

import { useReportsWebChrome } from './components/web-chrome';

export function SpendTiles({ totals }: { totals: SpendTotals }): React.JSX.Element {
  const { createLayoutStyles } = useReportsWebChrome();
  const layout = createLayoutStyles(usePalette());
  const tiles = [
    ['Purchases', totals.purchases],
    ['Repairs', totals.repairs],
    ['Maintenance', totals.maintenance],
  ] as const;
  return (
    <div className="hk-stats">
      <AppCard variant="obsidian" style={layout.card}>
        <AppText variant="body" tone="inverseMuted">
          Total recorded ({totals.currency})
        </AppText>
        <AppText variant="titleLg" tone="inverse">
          {formatCurrency(totals.total, totals.currency)}
        </AppText>
      </AppCard>
      {tiles.map(([label, amount]) => (
        <AppCard key={label} style={layout.card}>
          <AppText variant="body" tone="muted">
            {label}
          </AppText>
          <AppText variant="titleLg">{formatCurrency(amount, totals.currency)}</AppText>
        </AppCard>
      ))}
    </div>
  );
}
