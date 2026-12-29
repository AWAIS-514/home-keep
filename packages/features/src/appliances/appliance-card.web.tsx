import React from 'react';
import { View } from 'react-native';

import { type Appliance, getDaysRemaining, useHomeKeepDataStore } from '@homekeep/shared';
import { AppCard, AppText, StatusPill, usePalette } from '@homekeep/ui';

import { ApplianceImage } from './appliance-image.web';
import { STATUS_LABELS } from './appliance-options';
import { createWebAppliancesStyles } from './appliances.styles';
import { useAppliancesWebChrome } from './components/web-chrome';
import { getRecordedCost } from './helpers/get-recorded-cost.helper';
import { WarrantyMeter } from './warranty-meter.web';

export function ApplianceCard({ appliance }: { appliance: Appliance }): React.JSX.Element {
  const palette = usePalette();
  const { WebLink, createLayoutStyles } = useAppliancesWebChrome();
  const layout = createLayoutStyles(palette);
  const styles = createWebAppliancesStyles(palette);
  const repairs = useHomeKeepDataStore((s) => s.repairs);
  const maintenance = useHomeKeepDataStore((s) => s.maintenance);
  const purchases = useHomeKeepDataStore((s) => s.purchases);
  const appliances = useHomeKeepDataStore((s) => s.appliances);
  const { returnWindow } = appliance;
  const daysToReturn = returnWindow ? getDaysRemaining(returnWindow.deadlineDate) : -1;

  return (
    <WebLink to={`/appliances/${appliance.id}`} className="hk-card-link">
      <AppCard style={styles.card}>
        <ApplianceImage appliance={appliance} />
        <View style={layout.linkRow}>
          <StatusPill
            label={STATUS_LABELS[appliance.status]}
            tone={appliance.status === 'active' ? 'sage' : 'neutral'}
          />
          {daysToReturn >= 0 ? (
            <StatusPill
              label={daysToReturn === 0 ? 'Return: today' : `Return: ${daysToReturn}d left`}
              tone="copper"
            />
          ) : null}
        </View>
        <View style={layout.compactGap}>
          <AppText variant="titleSm">{appliance.name}</AppText>
          <AppText variant="mono" tone="muted">
            {appliance.roomLocation} • {appliance.model}
          </AppText>
        </View>
        <WarrantyMeter warranty={appliance.warranty} />
        <View style={[layout.rowBetween, styles.cardFooter]}>
          <AppText variant="caption" tone="muted">
            Recorded cost
          </AppText>
          <AppText variant="bodyStrong">
            {getRecordedCost(appliance, { appliances, repairs, maintenance, purchases })}
          </AppText>
        </View>
      </AppCard>
    </WebLink>
  );
}
