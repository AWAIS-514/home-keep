import React, { useState } from 'react';
import { View } from 'react-native';

import {
  type ApplianceStatus,
  formatCurrency,
  formatShortDate,
  getApplianceCosts,
  useHomeKeepDataStore,
} from '@homekeep/shared';
import { AppButton, AppCard, AppText, StatusPill, usePalette } from '@homekeep/ui';

import { ApplianceCare } from './appliance-care.web';
import { STATUS_LABELS, STATUS_OPTIONS } from './appliance-options';
import { ApplianceIssues } from './appliance-issues.web';
import { AppliancePurchases } from './appliance-purchases.web';
import { ApplianceRepairs } from './appliance-repairs.web';
import { ApplianceThumb } from './appliance-thumb.web';
import { ApplianceTimeline } from './appliance-timeline.web';
import { createWebAppliancesStyles } from './appliances.styles';
import { useAppliancesWebChrome } from './components/web-chrome';
import { getRecordedCost } from './helpers/get-recorded-cost.helper';
import { ReturnWindowCard } from './return-window-card.web';
import { WarrantyCard } from './warranty-card.web';

const TABS = [
  { value: 'coverage', label: 'Warranty & Return' },
  { value: 'history', label: 'History' },
  { value: 'purchases', label: 'Purchases' },
  { value: 'documents', label: 'Documents' },
  { value: 'care', label: 'Care' },
  { value: 'repairs', label: 'Repairs' },
  { value: 'issues', label: 'Issues' },
];

export function ApplianceDetailView({ applianceId }: { applianceId?: string }): React.JSX.Element {
  const palette = usePalette();
  const {
    AddDocumentCard,
    ChoicePills,
    DetailList,
    DocumentList,
    FormError,
    NotFoundView,
    ReminderCard,
    SelectField,
    SharingControls,
    WebLink,
    createLayoutStyles,
    services,
    showToast,
    useHouseholdAccess,
    useNavigation,
    useServiceAction,
  } = useAppliancesWebChrome();
  const layout = createLayoutStyles(palette);
  const styles = createWebAppliancesStyles(palette);
  const { navigate } = useNavigation();
  const appliances = useHomeKeepDataStore((s) => s.appliances);
  const purchases = useHomeKeepDataStore((s) => s.purchases);
  const documents = useHomeKeepDataStore((s) => s.documents);
  const repairs = useHomeKeepDataStore((s) => s.repairs);
  const maintenance = useHomeKeepDataStore((s) => s.maintenance);
  const { run, errorMsg } = useServiceAction();
  const { canEdit } = useHouseholdAccess();
  const [tab, setTab] = useState('coverage');
  const appliance = appliances.find((a) => a.id === applianceId);

  if (!appliance) {
    return (
      <NotFoundView
        title="Appliance not found"
        message="It may have been removed, or it belongs to another household."
        actionLabel="Back to Appliances"
        actionPath="/appliances"
      />
    );
  }

  const purchaseIds = purchases
    .filter((p) => p.linkedApplianceIds.includes(appliance.id))
    .map((p) => p.id);
  const files = documents.filter(
    (d) => d.applianceId === appliance.id || (d.purchaseId && purchaseIds.includes(d.purchaseId)),
  );

  const handleStatus = async (status: string) => {
    const saved = await run(() =>
      services.appliances.setStatus(appliance.id, status as ApplianceStatus),
    );
    if (saved) showToast('Status updated.');
  };

  return (
    <View style={layout.section}>
      <View style={layout.compactGap}>
        <WebLink to="/appliances" style={{ alignSelf: 'flex-start', padding: '4px 0' }}>
          <AppText variant="bodyStrong" tone="copper">
            ‹ Appliances
          </AppText>
        </WebLink>
        <AppCard style={layout.rowBetween}>
          <View style={styles.identity}>
            <ApplianceThumb appliance={appliance} size={72} />
            <View style={styles.identityText}>
              <View style={layout.linkRow}>
                <StatusPill
                  label={STATUS_LABELS[appliance.status]}
                  tone={appliance.status === 'active' ? 'sage' : 'neutral'}
                />
                <AppText variant="mono" tone="muted">
                  {appliance.roomLocation} • {appliance.category}
                </AppText>
              </View>
              <AppText variant="titleLg" role="heading" aria-level={1}>
                {appliance.name}
              </AppText>
              <AppText variant="mono" tone="muted">
                {appliance.brand} • {appliance.model}
              </AppText>
            </View>
          </View>
          {canEdit(appliance) ? (
            <AppButton
              label="Edit"
              accessibilityLabel={`Edit ${appliance.name}`}
              variant="secondary"
              onPress={() => navigate(`/appliances/${appliance.id}/edit`)}
            />
          ) : null}
        </AppCard>
      </View>

      <ChoicePills label="Appliance records" options={TABS} value={tab} onChange={setTab} />
      <div className="hk-split">
        <div>
          {tab === 'coverage' ? (
            <>
              <WarrantyCard appliance={appliance} />
              <ReturnWindowCard appliance={appliance} />
              <ReminderCard appliance={appliance} />
            </>
          ) : null}
          {tab === 'history' ? <ApplianceTimeline appliance={appliance} /> : null}
          {tab === 'purchases' ? <AppliancePurchases appliance={appliance} /> : null}
          {tab === 'documents' ? (
            <>
              {files.length ? (
                <DocumentList documents={files} />
              ) : (
                <AppText variant="body" tone="muted">
                  No documents yet.
                </AppText>
              )}
              <AddDocumentCard applianceId={appliance.id} />
            </>
          ) : null}
          {tab === 'care' ? <ApplianceCare appliance={appliance} /> : null}
          {tab === 'repairs' ? <ApplianceRepairs appliance={appliance} /> : null}
          {tab === 'issues' ? <ApplianceIssues appliance={appliance} /> : null}
        </div>
        <div>
          <AppCard style={layout.formCard}>
            <AppText variant="titleSm" role="heading" aria-level={2}>
              Details
            </AppText>
            <DetailList
              rows={[
                ['Serial number', appliance.serialNumber],
                ['Bought', appliance.purchaseDate && formatShortDate(appliance.purchaseDate)],
                [
                  'Installed',
                  appliance.installationDate && formatShortDate(appliance.installationDate),
                ],
                [
                  'Price',
                  getApplianceCosts(appliance, purchases)
                    .map((cost) => formatCurrency(cost.amount, cost.currency))
                    .join(' + '),
                ],
                [
                  'Recorded cost so far',
                  getRecordedCost(appliance, { appliances, purchases, repairs, maintenance }),
                ],
                ['Notes', appliance.notes],
              ]}
            />
            {canEdit(appliance) ? (
              <SelectField
                label="Status"
                options={STATUS_OPTIONS}
                value={appliance.status}
                onChange={handleStatus}
              />
            ) : null}
            <SharingControls kind="appliances" record={appliance} name={appliance.name} />
            <FormError message={errorMsg} />
          </AppCard>
        </div>
      </div>
    </View>
  );
}
