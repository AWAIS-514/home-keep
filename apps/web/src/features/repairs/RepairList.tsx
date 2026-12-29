import React from 'react';

import { RepairList as FeatureRepairList, type RepairListProps } from '@homekeep/features';

import { RepairsWebChrome } from './RepairsWebChrome';

export function RepairList(props: RepairListProps): React.JSX.Element {
  return (
    <RepairsWebChrome>
      <FeatureRepairList {...props} />
    </RepairsWebChrome>
  );
}
