import React from 'react';
import { View } from 'react-native';

import {
  formatCurrency,
  formatShortDate,
  getRepairTitle,
  type Repair,
  useHomeKeepDataStore,
} from '@homekeep/shared';
import { AppText, StatusPill } from '@homekeep/ui';

import { getRepairTone } from './helpers/get-repair-tone.helper';
import type { RepairListProps } from './types/repair-list.types';
import { REPAIR_STATUS_LABELS } from './repair-options';
import { useRepairsWebChrome } from './components/web-chrome';

/** The table alone, for a card that already has a title. Newest visit first. */
export function RepairTable({
  repairs,
  showAppliance = false,
}: RepairListProps): React.JSX.Element {
  const { DataTable, WebLink } = useRepairsWebChrome();
  const appliances = useHomeKeepDataStore((s) => s.appliances);
  const columns = [
    {
      key: 'repair',
      header: 'Repair',
      render: (repair: Repair) => {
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
      render: (repair: Repair) => (
        <AppText variant="mono">{formatShortDate(repair.visitDate)}</AppText>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (repair: Repair) => (
        <StatusPill label={REPAIR_STATUS_LABELS[repair.status]} tone={getRepairTone(repair)} />
      ),
    },
    {
      key: 'cost',
      header: 'Cost',
      align: 'end',
      render: (repair: Repair) => (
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
      getRowKey={(repair: Repair) => repair.id}
    />
  );
}
