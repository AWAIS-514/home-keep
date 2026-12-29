import React from 'react';
import { View } from 'react-native';

import {
  type Appliance,
  formatCurrency,
  formatShortDate,
  getApplianceTimeline,
  type TimelineEvent,
  type TimelineKind,
  useHomeKeepDataStore,
} from '@homekeep/shared';
import { AppCard, AppText, StatusPill, usePalette } from '@homekeep/ui';

import { useAppliancesWebChrome } from './components/web-chrome';

const KIND_LABELS: Readonly<Record<TimelineKind, string>> = {
  purchase: 'Purchase',
  installation: 'Installation',
  warranty: 'Warranty',
  issue: 'Issue',
  repair: 'Repair',
  maintenance: 'Maintenance',
};

export function ApplianceTimeline({ appliance }: { appliance: Appliance }): React.JSX.Element {
  const palette = usePalette();
  const { WebLink, createLayoutStyles } = useAppliancesWebChrome();
  const layout = createLayoutStyles(palette);
  const purchases = useHomeKeepDataStore((s) => s.purchases);
  const issues = useHomeKeepDataStore((s) => s.issues);
  const repairs = useHomeKeepDataStore((s) => s.repairs);
  const maintenance = useHomeKeepDataStore((s) => s.maintenance);
  const events = getApplianceTimeline(appliance, { purchases, issues, repairs, maintenance });

  if (events.length === 0) {
    return (
      <AppText variant="body" tone="muted">
        Nothing has happened yet. Purchases, issues, repairs and finished maintenance appear here.
      </AppText>
    );
  }

  const renderEvent = (event: TimelineEvent) => (
    <AppCard style={layout.rowBetween}>
      <View style={layout.compactGap}>
        <AppText variant="caption" tone="muted">
          {formatShortDate(event.date)}
        </AppText>
        <AppText variant="bodyStrong">{event.title}</AppText>
        {event.detail ? <AppText variant="body">{event.detail}</AppText> : null}
      </View>
      <View style={layout.linkRow}>
        <StatusPill label={KIND_LABELS[event.kind]} tone="neutral" />
        {event.cost ? (
          <AppText variant="bodyStrong" tone="copper">
            {formatCurrency(event.cost.amount, event.cost.currency)}
          </AppText>
        ) : null}
      </View>
    </AppCard>
  );

  return (
    <ol className="hk-timeline" style={{ borderColor: palette.border }}>
      {events.map((event) => (
        <li key={event.id}>
          {event.path ? (
            <WebLink to={event.path}>{renderEvent(event)}</WebLink>
          ) : (
            renderEvent(event)
          )}
        </li>
      ))}
    </ol>
  );
}
