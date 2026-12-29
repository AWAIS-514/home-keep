import React from 'react';

import type { MaintenanceTask } from '@homekeep/shared';

import { useCareWebChrome } from './components/web-chrome';
import { TaskDialogActions } from './task-dialog-actions.web';
import { TaskFields } from './task-fields.web';
import { useTaskAction } from './hooks/use-task-action';
import { useTaskDraft } from './hooks/use-task-draft';

export function EditTaskDialog({
  task,
  onClose,
}: {
  task: MaintenanceTask;
  onClose: () => void;
}): React.JSX.Element {
  const { Dialog, services } = useCareWebChrome();
  const { submit, ...state } = useTaskAction(onClose);
  const form = useTaskDraft(task);

  return (
    <Dialog title="Edit task" onClose={onClose}>
      <TaskFields form={form} />
      <TaskDialogActions
        label="Save Task"
        {...state}
        onSubmit={() =>
          submit(() => services.maintenance.update(task.id, form.toInput()), 'Task updated.')
        }
        onClose={onClose}
      />
    </Dialog>
  );
}
