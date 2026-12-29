import React from 'react';

import { HouseholdView as FeatureHouseholdView } from '@homekeep/features';

import { HouseholdWebChrome } from './HouseholdWebChrome';

export function HouseholdView(): React.JSX.Element {
  return (
    <HouseholdWebChrome>
      <FeatureHouseholdView />
    </HouseholdWebChrome>
  );
}
