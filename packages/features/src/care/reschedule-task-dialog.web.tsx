import React, { useState } from 'react';

import { getTodayIso, type MaintenanceTask } from '@homekeep/shared';

import { useCareWebChrome } from './components/web-chrome';
import { TaskDialogActions } from './task-dialog-actions.web';
import { useTaskAction } from './hooks/use-task-action';

export function RescheduleTaskDialog({
  task,
  onClose,
}: {
  task: MaintenanceTask;
  onClose: () => void;
}): React.JSX.Element {
  const { DateField, Dialog, services } = useCareWebChrome();
  const { submit, ...state } = useTaskAction(onClose);
  const [dueDate, setDueDate] = useState(task.dueDate);

  return (
    <Dialog title={`Reschedule: ${task.title}`} onClose={onClose}>
      <DateField
        label="New due date"
        required
        min={getTodayIso()}
        hint="Its reminder moves too"
        value={dueDate}
        onChange={setDueDate}
      />
      <TaskDialogActions
        label="Save New Date"
        {...state}
        onSubmit={() =>
          submit(() => services.maintenance.reschedule(task.id, dueDate), 'Task rescheduled.')
        }
        onClose={onClose}
      />
    </Dialog>
  );
}
