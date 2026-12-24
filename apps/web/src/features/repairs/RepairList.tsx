import React from 'react';
import { View } from 'react-native';

import {
  formatCurrency,
  formatShortDate,
  getRepairTitle,
  type Repair,
  useHomeKeepDataStore,
} from '@homekeep/shared';
import { AppCard, AppText, StatusPill } from '@homekeep/ui';

import { DataTable, type TableColumn, WebLink } from '../../components';
import { getRepairTone, REPAIR_STATUS_LABELS } from './repairOptions';

interface RepairListProps {
  repairs: readonly Repair[];
  showAppliance?: boolean;
}

export function RepairList(props: RepairListProps): React.JSX.Element {
  return (
    <AppCard padded={false} style={{ overflow: 'hidden' }}>
      <RepairTable {...props} />
    </AppCard>
  );
}

/** The table alone, for a card that already has a title. Newest visit first. */
export function RepairTable({
  repairs,
  showAppliance = false,
}: RepairListProps): React.JSX.Element {
  const appliances = useHomeKeepDataStore((s) => s.appliances);
  const columns: readonly TableColumn<Repair>[] = [
    {
      key: 'repair',
      header: 'Repair',
      render: (repair) => {
        const details = [
          showAppliance ? appliances.find((a) => a.id === repair.applianceId)?.name : undefined,
          repair.technicianName,
        ];
        return (
          <View>
            <WebLink to={`/repairs/${repair.id}`}>
              <AppText variant="bodyStrong">{getRepairTitle(repair)}</AppText>
            </WebLink>
            <AppText variant="caption" tone="muted">
              {details.filter(Boolean).join(' • ')}
            </AppText>
          </View>
        );
      },
    },
    {
      key: 'date',
      header: 'Date',
      render: (repair) => <AppText variant="mono">{formatShortDate(repair.visitDate)}</AppText>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (repair) => (
        <StatusPill label={REPAIR_STATUS_LABELS[repair.status]} tone={getRepairTone(repair)} />
      ),
    },
    {
      key: 'cost',
      header: 'Cost',
      align: 'end',
      render: (repair) => (
        <AppText variant="bodyStrong">
          {repair.totalCost > 0 ? formatCurrency(repair.totalCost, repair.currency) : '—'}
        </AppText>
      ),
    },
  ];
  return (
    <DataTable
      caption="Repairs"
      columns={columns}
      rows={[...repairs].sort((a, b) => b.visitDate.localeCompare(a.visitDate))}
      getRowKey={(repair) => repair.id}
    />
  );
}
