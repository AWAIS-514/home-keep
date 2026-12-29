import React from 'react';

import { RepairsView as FeatureRepairsView } from '@homekeep/features';

import { RepairsWebChrome } from './RepairsWebChrome';

export function RepairsView(): React.JSX.Element {
  return (
    <RepairsWebChrome>
      <FeatureRepairsView />
    </RepairsWebChrome>
  );
}
