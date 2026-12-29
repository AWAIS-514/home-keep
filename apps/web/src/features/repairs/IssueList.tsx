import React from 'react';

import { IssueList as FeatureIssueList } from '@homekeep/features';
import type { Issue } from '@homekeep/shared';

import { RepairsWebChrome } from './RepairsWebChrome';

export function IssueList({
  issues,
  showAppliance,
}: {
  issues: readonly Issue[];
  showAppliance?: boolean;
}): React.JSX.Element {
  return (
    <RepairsWebChrome>
      <FeatureIssueList issues={issues} showAppliance={showAppliance} />
    </RepairsWebChrome>
  );
}
