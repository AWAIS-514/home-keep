import React from 'react';

import { RepairTable as FeatureRepairTable, type RepairListProps } from '@homekeep/features';

import { RepairsWebChrome } from './RepairsWebChrome';

export function RepairTable(props: RepairListProps): React.JSX.Element {
  return (
    <RepairsWebChrome>
      <FeatureRepairTable {...props} />
    </RepairsWebChrome>
  );
}
