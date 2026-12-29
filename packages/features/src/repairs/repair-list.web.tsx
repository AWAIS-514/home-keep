import React from 'react';

import { AppCard } from '@homekeep/ui';

import type { RepairListProps } from './types/repair-list.types';
import { RepairTable } from './repair-table.web';

export function RepairList(props: RepairListProps): React.JSX.Element {
  return (
    <AppCard padded={false} style={{ overflow: 'hidden' }}>
      <RepairTable {...props} />
    </AppCard>
  );
}
