import React from 'react';

import { IssueDialog as FeatureIssueDialog } from '@homekeep/features';
import type { Issue } from '@homekeep/shared';

import { RepairsWebChrome } from './RepairsWebChrome';

export function IssueDialog({
  issue,
  applianceId,
  onClose,
}: {
  issue?: Issue;
  applianceId?: string;
  onClose: () => void;
}): React.JSX.Element {
  return (
    <RepairsWebChrome>
      <FeatureIssueDialog issue={issue} applianceId={applianceId} onClose={onClose} />
    </RepairsWebChrome>
  );
}
