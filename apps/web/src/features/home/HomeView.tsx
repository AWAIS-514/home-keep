import React from 'react';
import { View } from 'react-native';

import { formatCurrency, formatShortDate } from '@homekeep/shared';
import { AppCard, AppText, usePalette } from '@homekeep/ui';

import { IconTile, PageHeader, SectionCard, StateMessage, WebLink } from '../../components';
import { useNavigation } from '../../core/navigation';
import { createWebLayoutStyles } from '../../styles/layout.styles';
import { ApplianceThumb } from '../appliances/ApplianceThumb';
import { WarrantyMeter } from '../appliances/WarrantyMeter';
import { DeadlineRows } from '../deadlines';
import { RepairTable } from '../repairs';
import { createHomeViewStyles } from './home.styles';
import { QuickDecoder } from './QuickDecoder';
import { SOON_DAYS, useHomeView } from './useHomeView';

function CardLink({ to, label }: { to: string; label: string }): React.JSX.Element {
  return (
    <WebLink to={to}>
      <AppText variant="bodyStrong" tone="copper">
        {label}
      </AppText>
    </WebLink>
  );
}

export function HomeView(): React.JSX.Element {
  const palette = usePalette();
  const layout = createWebLayoutStyles(palette);
  const styles = createHomeViewStyles(palette);
  const { navigate } = useNavigation();
  const vm = useHomeView();

  const getRowStyle = (index: number) => [
    layout.rowBetween,
    layout.listRow,
    index > 0 ? layout.listDivider : null,
  ];

  return (
    <View style={layout.section}>
      <PageHeader eyebrow={vm.householdName} title="Home overview" />

      {vm.isEmpty ? (
        <StateMessage
          title="Start with one purchase"
          message="Save a receipt with its return deadline. You can create the appliance profile from the same form, then add its warranty."
          actionLabel="Add Your First Purchase"
          onAction={() => navigate('/purchases/new')}
        />
      ) : (
        <div className="hk-stats">
          {vm.stats.map((stat) => (
            <WebLink key={stat.label} to={stat.path} className="hk-card-link">
              <AppCard style={layout.card}>
                <View style={[layout.rowBetween, { flexWrap: 'nowrap' }]}>
                  <AppText variant="body" tone="muted" style={layout.shrink}>
                    {stat.label}
                  </AppText>
                  <IconTile name={stat.icon} tone={stat.tone} size={32} />
                </View>
                <AppText variant="titleLg">{stat.value}</AppText>
                <AppText variant="mono" tone="muted">
                  {stat.detail}
                </AppText>
              </AppCard>
            </WebLink>
          ))}
        </div>
      )}

      <div className="hk-split">
        <div>
          {vm.recentAppliances.length ? (
            <SectionCard
              title="Appliance warranties"
              description="How much of each warranty is left"
              action={<CardLink to="/appliances" label="All appliances" />}
            >
              {vm.recentAppliances.map((appliance, index) => (
                <WebLink
                  key={appliance.id}
                  to={`/appliances/${appliance.id}`}
                  className="hk-row"
                  style={{ ...styles.applianceRow, ...(index > 0 ? styles.divider : null) }}
                >
                  <View style={[layout.linkRow, { flexWrap: 'nowrap', gap: 12 }]}>
                    <ApplianceThumb appliance={appliance} size={44} />
                    <View style={layout.compactGap}>
                      <AppText variant="bodyStrong">{appliance.name}</AppText>
                      <AppText variant="mono" tone="muted">
                        {appliance.roomLocation} • {appliance.model}
                      </AppText>
                    </View>
                  </View>
                  <WarrantyMeter
                    warranty={appliance.warranty}
                    label={appliance.warranty?.provider}
                  />
                </WebLink>
              ))}
            </SectionCard>
          ) : null}

          {vm.recentRepairs.length ? (
            <SectionCard
              title="Recent repairs"
              action={<CardLink to="/repairs" label="All repairs" />}
            >
              <RepairTable repairs={vm.recentRepairs} showAppliance />
            </SectionCard>
          ) : null}

          {vm.recentPurchases.length ? (
            <SectionCard
              title="Recent purchases"
              action={<CardLink to="/purchases" label="All purchases" />}
            >
              {vm.recentPurchases.map((purchase, index) => (
                <WebLink
                  key={purchase.id}
                  to={`/purchases/${purchase.id}`}
                  className="hk-row"
                  style={{ borderRadius: 0 }}
                >
                  <View style={getRowStyle(index)}>
                    <View style={layout.compactGap}>
                      <AppText variant="bodyStrong">{purchase.productName}</AppText>
                      <AppText variant="caption" tone="muted">
                        {purchase.seller} • {formatShortDate(purchase.purchaseDate)}
                      </AppText>
                    </View>
                    <AppText variant="bodyStrong">
                      {formatCurrency(purchase.price, purchase.currency)}
                    </AppText>
                  </View>
                </WebLink>
              ))}
            </SectionCard>
          ) : null}
        </div>

        <div>
          {!vm.isEmpty ? (
            <SectionCard
              title="Next deadlines"
              description={`${vm.deadlinesSoon} in the next ${SOON_DAYS} days`}
              action={<CardLink to="/warranties" label="See all" />}
            >
              {vm.nextDeadlines.length ? (
                <DeadlineRows deadlines={vm.nextDeadlines} isNarrow />
              ) : (
                <AppText variant="body" tone="muted" style={layout.listRow}>
                  Nothing is coming up.
                </AppText>
              )}
            </SectionCard>
          ) : null}
          <QuickDecoder />
          {vm.activities.length ? (
            <SectionCard title="Recent activity">
              {vm.activities.map((activity, index) => (
                <WebLink
                  key={activity.id}
                  to={activity.targetPath}
                  className="hk-row"
                  style={{ borderRadius: 0 }}
                >
                  <View style={getRowStyle(index)}>
                    <AppText variant="body" style={layout.shrink}>
                      {activity.label}
                    </AppText>
                    <AppText variant="mono" tone="muted">
                      {formatShortDate(activity.timestamp)}
                    </AppText>
                  </View>
                </WebLink>
              ))}
            </SectionCard>
          ) : null}
        </div>
      </div>
    </View>
  );
}
