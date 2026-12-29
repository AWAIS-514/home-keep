import React from 'react';
import { View } from 'react-native';

import { formatShortDate, type Warranty } from '@homekeep/shared';
import { AppText, ProgressBar, usePalette } from '@homekeep/ui';

import { useAppliancesWebChrome } from './components/web-chrome';
import { describeWarranty } from './helpers/describe-warranty.helper';

/** How much of a warranty is left. The bar gets shorter as the end comes closer. */
export function WarrantyMeter({
  warranty,
  label,
}: {
  warranty?: Warranty;
  /** Shown before the time left; the end date when missing. */
  label?: string;
}): React.JSX.Element {
  const { createLayoutStyles } = useAppliancesWebChrome();
  const layout = createLayoutStyles(usePalette());
  if (!warranty) {
    return (
      <AppText variant="caption" tone="muted">
        No warranty recorded
      </AppText>
    );
  }
  const { timeLeft, percentLeft, tone } = describeWarranty(warranty);
  const end = `${warranty.state === 'expired' ? 'Ended' : 'Until'} ${formatShortDate(warranty.endDate)}`;
  return (
    <View style={{ gap: 6, width: '100%' }}>
      <View style={[layout.rowBetween, { flexWrap: 'wrap', gap: 4 }]}>
        <AppText variant="mono" tone="muted" numberOfLines={1} style={layout.shrink}>
          {label ?? end}
          {warranty.isEstimatedEnd ? ' (estimated)' : ''}
        </AppText>
        <AppText variant="mono" tone={tone} style={{ flexShrink: 0 }}>
          {timeLeft}
        </AppText>
      </View>
      <ProgressBar value={percentLeft} tone={tone} height={8} />
    </View>
  );
}
