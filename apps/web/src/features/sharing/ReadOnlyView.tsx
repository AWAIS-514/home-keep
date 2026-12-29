import React from 'react';

import { ReadOnlyView as FeatureReadOnlyView } from '@homekeep/features';

import { HouseholdWebChrome } from '../household/HouseholdWebChrome';

export function ReadOnlyView({ backPath }: { backPath: string }): React.JSX.Element {
  return (
    <HouseholdWebChrome>
      <FeatureReadOnlyView backPath={backPath} />
    </HouseholdWebChrome>
  );
}
