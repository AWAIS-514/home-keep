import React from 'react';

import { type Appliance, useHomeKeepDataStore } from '@homekeep/shared';

import { ApplianceEmptyNote } from './appliance-empty-note.web';
import { useAppliancesWebChrome } from './components/web-chrome';

export function ApplianceCare({ appliance }: { appliance: Appliance }): React.JSX.Element {
  const { AddTaskCard, TaskList } = useAppliancesWebChrome();
  const maintenance = useHomeKeepDataStore((s) => s.maintenance);
  const tasks = maintenance.filter((task) => task.applianceId === appliance.id);
  return (
    <>
      {tasks.length ? (
        <TaskList tasks={tasks} />
      ) : (
        <ApplianceEmptyNote>No maintenance tasks yet.</ApplianceEmptyNote>
      )}
      <AddTaskCard applianceId={appliance.id} />
    </>
  );
}
