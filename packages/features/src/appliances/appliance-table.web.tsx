import React from 'react';
import { View } from 'react-native';

import { type Appliance, useHomeKeepDataStore } from '@homekeep/shared';
import { AppCard, AppText, StatusPill, usePalette } from '@homekeep/ui';

import { ApplianceThumb } from './appliance-thumb.web';
import { STATUS_LABELS } from './appliance-options';
import { useAppliancesWebChrome } from './components/web-chrome';
import { getRecordedCost } from './helpers/get-recorded-cost.helper';
import { WarrantyMeter } from './warranty-meter.web';

export function ApplianceTable({
  appliances: rows,
}: {
  appliances: readonly Appliance[];
}): React.JSX.Element {
  const { DataTable, WebLink, createLayoutStyles } = useAppliancesWebChrome();
  const layout = createLayoutStyles(usePalette());
  const appliances = useHomeKeepDataStore((s) => s.appliances);
  const repairs = useHomeKeepDataStore((s) => s.repairs);
  const maintenance = useHomeKeepDataStore((s) => s.maintenance);
  const purchases = useHomeKeepDataStore((s) => s.purchases);
  const records = { appliances, repairs, maintenance, purchases };

  const twoLines = (first: string, second: string, isData = false) => (
    <View>
      <AppText variant={isData ? 'mono' : 'body'}>{first}</AppText>
      <AppText variant={isData ? 'mono' : 'caption'} tone="muted">
        {second}
      </AppText>
    </View>
  );

  const columns: readonly any[] = [
    {
      key: 'name',
      header: 'Appliance',
      render: (a: Appliance) => (
        <WebLink to={`/appliances/${a.id}`}>
          <View style={[layout.linkRow, { flexWrap: 'nowrap', gap: 12 }]}>
            <ApplianceThumb appliance={a} />
            <View style={layout.shrink}>
              <AppText variant="bodyStrong">{a.name}</AppText>
              <AppText variant="caption" tone="muted">
                {a.brand}
              </AppText>
            </View>
          </View>
        </WebLink>
      ),
    },
    { key: 'room', header: 'Room', render: (a: Appliance) => twoLines(a.roomLocation, a.category) },
    {
      key: 'model',
      header: 'Model / Serial',
      render: (a: Appliance) => twoLines(a.model, a.serialNumber || '—', true),
    },
    {
      key: 'warranty',
      header: 'Warranty',
      render: (a: Appliance) => (
        <div className="hk-meter-cell">
          <WarrantyMeter warranty={a.warranty} />
        </div>
      ),
    },
    {
      key: 'cost',
      header: 'Recorded cost',
      align: 'end',
      render: (a: Appliance) => (
        <AppText variant="bodyStrong">{getRecordedCost(a, records)}</AppText>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      align: 'end',
      render: (a: Appliance) => (
        <StatusPill
          label={STATUS_LABELS[a.status]}
          tone={a.status === 'active' ? 'sage' : 'neutral'}
        />
      ),
    },
  ];

  return (
    <AppCard padded={false} style={{ overflow: 'hidden' }}>
      <DataTable
        caption="Appliances"
        columns={columns}
        rows={rows}
        getRowKey={(a: Appliance) => a.id}
      />
    </AppCard>
  );
}
