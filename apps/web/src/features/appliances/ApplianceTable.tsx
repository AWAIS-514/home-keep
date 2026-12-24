import React from 'react';
import { View } from 'react-native';

import { type Appliance, useHomeKeepDataStore } from '@homekeep/shared';
import { AppCard, AppText, StatusPill, usePalette } from '@homekeep/ui';

import { DataTable, type TableColumn, WebLink } from '../../components';
import { createWebLayoutStyles } from '../../styles/layout.styles';
import { getRecordedCost } from './applianceDisplay';
import { STATUS_LABELS } from './applianceOptions';
import { ApplianceThumb } from './ApplianceThumb';
import { WarrantyMeter } from './WarrantyMeter';

export function ApplianceTable({
  appliances,
}: {
  appliances: readonly Appliance[];
}): React.JSX.Element {
  const layout = createWebLayoutStyles(usePalette());
  const records = useHomeKeepDataStore();

  const twoLines = (first: string, second: string, isData = false) => (
    <View>
      <AppText variant={isData ? 'mono' : 'body'}>{first}</AppText>
      <AppText variant={isData ? 'mono' : 'caption'} tone="muted">
        {second}
      </AppText>
    </View>
  );

  const columns: readonly TableColumn<Appliance>[] = [
    {
      key: 'name',
      header: 'Appliance',
      render: (a) => (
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
    { key: 'room', header: 'Room', render: (a) => twoLines(a.roomLocation, a.category) },
    {
      key: 'model',
      header: 'Model / Serial',
      render: (a) => twoLines(a.model, a.serialNumber || '—', true),
    },
    {
      key: 'warranty',
      header: 'Warranty',
      render: (a) => (
        <div className="hk-meter-cell">
          <WarrantyMeter warranty={a.warranty} />
        </div>
      ),
    },
    {
      key: 'cost',
      header: 'Recorded cost',
      align: 'end',
      render: (a) => <AppText variant="bodyStrong">{getRecordedCost(a, records)}</AppText>,
    },
    {
      key: 'status',
      header: 'Status',
      align: 'end',
      render: (a) => (
        <StatusPill
          label={STATUS_LABELS[a.status]}
          tone={a.status === 'active' ? 'sage' : 'neutral'}
        />
      ),
    },
  ];

  return (
    <AppCard padded={false} style={{ overflow: 'hidden' }}>
      <DataTable caption="Appliances" columns={columns} rows={appliances} getRowKey={(a) => a.id} />
    </AppCard>
  );
}
