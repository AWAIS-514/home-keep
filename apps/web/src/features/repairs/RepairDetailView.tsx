import React from 'react';

import { RepairDetailView as FeatureRepairDetailView } from '@homekeep/features';

import { RepairsWebChrome } from './RepairsWebChrome';

export function RepairDetailView({ repairId }: { repairId?: string }): React.JSX.Element {
  return (
    <RepairsWebChrome>
      <FeatureRepairDetailView repairId={repairId} />
    </RepairsWebChrome>
  );
}
