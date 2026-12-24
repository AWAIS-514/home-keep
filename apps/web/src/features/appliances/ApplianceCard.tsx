import React from 'react';
import { View } from 'react-native';

import { type Appliance, getDaysRemaining, useHomeKeepDataStore } from '@homekeep/shared';
import { AppCard, AppText, StatusPill, usePalette } from '@homekeep/ui';

import { WebLink } from '../../components';
import { createWebLayoutStyles } from '../../styles/layout.styles';
import { getRecordedCost } from './applianceDisplay';
import { ApplianceImage } from './ApplianceImage';
import { STATUS_LABELS } from './applianceOptions';
import { createWebAppliancesStyles } from './appliances.styles';
import { WarrantyMeter } from './WarrantyMeter';

export function ApplianceCard({ appliance }: { appliance: Appliance }): React.JSX.Element {
  const palette = usePalette();
  const layout = createWebLayoutStyles(palette);
  const styles = createWebAppliancesStyles(palette);
  const records = useHomeKeepDataStore();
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
          <AppText variant="bodyStrong">{getRecordedCost(appliance, records)}</AppText>
        </View>
      </AppCard>
    </WebLink>
  );
}
