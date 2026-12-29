import React from 'react';

import { TaskList as FeatureTaskList } from '@homekeep/features';
import type { MaintenanceTask } from '@homekeep/shared';

import { CareWebChrome } from './CareWebChrome';

export function TaskList({
  tasks,
  showAppliance,
}: {
  tasks: readonly MaintenanceTask[];
  showAppliance?: boolean;
}): React.JSX.Element {
  return (
    <CareWebChrome>
      <FeatureTaskList tasks={tasks} showAppliance={showAppliance} />
    </CareWebChrome>
  );
}
