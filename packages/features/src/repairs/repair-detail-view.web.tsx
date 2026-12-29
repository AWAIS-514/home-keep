import React from 'react';

import { useHomeKeepDataStore } from '@homekeep/shared';

import { RepairDetail } from './repair-detail.web';
import { RepairNotFound } from './repair-not-found.web';

export function RepairDetailView({ repairId }: { repairId?: string }): React.JSX.Element {
  const repair = useHomeKeepDataStore((s) => s.repairs.find((r) => r.id === repairId));
  return repair ? <RepairDetail repair={repair} /> : <RepairNotFound />;
}
