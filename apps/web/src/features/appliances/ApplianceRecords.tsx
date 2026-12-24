import React, { useState } from 'react';
import { View } from 'react-native';

import {
  type Appliance,
  formatCurrency,
  formatShortDate,
  useHomeKeepDataStore,
} from '@homekeep/shared';
import { AppButton, AppCard, AppText, usePalette } from '@homekeep/ui';

import { WebLink } from '../../components';
import { useNavigation } from '../../core/navigation';
import { createWebLayoutStyles } from '../../styles/layout.styles';
import { AddTaskCard, TaskList } from '../care';
import { IssueDialog, IssueList, RepairList } from '../repairs';

interface RecordsProps {
  appliance: Appliance;
}

function EmptyNote({ children }: { children: string }): React.JSX.Element {
  return (
    <AppText variant="body" tone="muted">
      {children}
    </AppText>
  );
}

export function AppliancePurchases({ appliance }: RecordsProps): React.JSX.Element {
  const layout = createWebLayoutStyles(usePalette());
  const { navigate } = useNavigation();
  const purchases = useHomeKeepDataStore((s) => s.purchases);
  const linked = purchases.filter((p) => p.linkedApplianceIds.includes(appliance.id));

  return (
    <View style={layout.card}>
      {linked.length === 0 ? <EmptyNote>No purchase is linked yet.</EmptyNote> : null}
      {linked.map((purchase) => (
        <WebLink key={purchase.id} to={`/purchases/${purchase.id}`}>
          <AppCard style={layout.rowBetween}>
            <View style={layout.compactGap}>
              <AppText variant="bodyStrong">{purchase.productName}</AppText>
              <AppText variant="caption" tone="muted">
                {purchase.seller} • {formatShortDate(purchase.purchaseDate)}
                {purchase.archived ? ' • Archived' : ''}
              </AppText>
            </View>
            <AppText variant="bodyStrong" tone="copper">
              {formatCurrency(purchase.price, purchase.currency)}
            </AppText>
          </AppCard>
        </WebLink>
      ))}
      <AppButton
        label="Add a Purchase for This"
        variant="secondary"
        style={layout.startBtn}
        onPress={() => navigate(`/purchases/new?appliance=${encodeURIComponent(appliance.id)}`)}
      />
    </View>
  );
}

export function ApplianceCare({ appliance }: RecordsProps): React.JSX.Element {
  const maintenance = useHomeKeepDataStore((s) => s.maintenance);
  const tasks = maintenance.filter((task) => task.applianceId === appliance.id);
  return (
    <>
      {tasks.length ? <TaskList tasks={tasks} /> : <EmptyNote>No maintenance tasks yet.</EmptyNote>}
      <AddTaskCard applianceId={appliance.id} />
    </>
  );
}

export function ApplianceRepairs({ appliance }: RecordsProps): React.JSX.Element {
  const layout = createWebLayoutStyles(usePalette());
  const { navigate } = useNavigation();
  const allRepairs = useHomeKeepDataStore((s) => s.repairs);
  const repairs = allRepairs.filter((repair) => repair.applianceId === appliance.id);
  return (
    <>
      {repairs.length ? (
        <RepairList repairs={repairs} />
      ) : (
        <EmptyNote>No repairs recorded.</EmptyNote>
      )}
      <AppButton
        label="Add Repair"
        style={layout.startBtn}
        onPress={() => navigate(`/repairs/new?appliance=${encodeURIComponent(appliance.id)}`)}
      />
    </>
  );
}

export function ApplianceIssues({ appliance }: RecordsProps): React.JSX.Element {
  const layout = createWebLayoutStyles(usePalette());
  const { navigate } = useNavigation();
  const allIssues = useHomeKeepDataStore((s) => s.issues);
  const issues = allIssues.filter((issue) => issue.applianceId === appliance.id);
  const [isReporting, setIsReporting] = useState(false);
  return (
    <>
      {issues.length ? <IssueList issues={issues} /> : <EmptyNote>No issues recorded.</EmptyNote>}
      <View style={layout.linkRow}>
        <AppButton label="Report Issue" onPress={() => setIsReporting(true)} />
        <AppButton
          label="Look Up an Error Code"
          variant="secondary"
          onPress={() => navigate('/decoder')}
        />
      </View>
      {isReporting ? (
        <IssueDialog applianceId={appliance.id} onClose={() => setIsReporting(false)} />
      ) : null}
    </>
  );
}
