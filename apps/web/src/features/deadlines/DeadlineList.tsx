import React from 'react';

import { DeadlineList as FeatureDeadlineList } from '@homekeep/features';
import type { Deadline } from '@homekeep/shared';

import { DeadlinesWebChrome } from './DeadlinesWebChrome';

export function DeadlineList({ deadlines }: { deadlines: readonly Deadline[] }): React.JSX.Element {
  return (
    <DeadlinesWebChrome>
      <FeatureDeadlineList deadlines={deadlines} />
    </DeadlinesWebChrome>
  );
}
