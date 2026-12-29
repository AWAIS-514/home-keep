import React from 'react';

import { DeadlineRows as FeatureDeadlineRows } from '@homekeep/features';
import type { Deadline } from '@homekeep/shared';

import { DeadlinesWebChrome } from './DeadlinesWebChrome';

export function DeadlineRows({
  deadlines,
  isNarrow,
}: {
  deadlines: readonly Deadline[];
  isNarrow?: boolean;
}): React.JSX.Element {
  return (
    <DeadlinesWebChrome>
      <FeatureDeadlineRows deadlines={deadlines} isNarrow={isNarrow} />
    </DeadlinesWebChrome>
  );
}
