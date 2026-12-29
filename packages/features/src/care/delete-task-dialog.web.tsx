import React from 'react';

import type { MaintenanceTask } from '@homekeep/shared';
import { AppText } from '@homekeep/ui';

import { useCareWebChrome } from './components/web-chrome';
import { TaskDialogActions } from './task-dialog-actions.web';
import { useTaskAction } from './hooks/use-task-action';

export function DeleteTaskDialog({
  task,
  onClose,
}: {
  task: MaintenanceTask;
  onClose: () => void;
}): React.JSX.Element {
  const { Dialog, services } = useCareWebChrome();
  const { submit, ...state } = useTaskAction(onClose);
  return (
    <Dialog title="Delete this task?" onClose={onClose}>
      <AppText variant="body">
        “{task.title}” and its cost will be removed for good. Other rounds of it stay.
      </AppText>
      <TaskDialogActions
        label="Delete Task"
        {...state}
        onSubmit={() => submit(() => services.maintenance.remove(task.id), 'Task deleted.')}
        onClose={onClose}
      />
    </Dialog>
  );
}
