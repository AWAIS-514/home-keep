import React from 'react';

import { JoinView as FeatureJoinView } from '@homekeep/features';

import { HouseholdWebChrome } from './HouseholdWebChrome';

export function JoinView({ code }: { code?: string }): React.JSX.Element {
  return (
    <HouseholdWebChrome>
      <FeatureJoinView code={code} />
    </HouseholdWebChrome>
  );
}
