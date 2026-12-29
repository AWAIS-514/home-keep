import React from 'react';

import type { Deadline } from '@homekeep/shared';
import { AppCard } from '@homekeep/ui';

import { DeadlineRows } from './deadline-rows.web';

export function DeadlineList({ deadlines }: { deadlines: readonly Deadline[] }): React.JSX.Element {
  return (
    <AppCard padded={false} style={{ overflow: 'hidden' }}>
      <DeadlineRows deadlines={deadlines} />
    </AppCard>
  );
}
