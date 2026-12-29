import React, { useState } from 'react';

import { getNextDueDate, type MaintenanceTask } from '@homekeep/shared';
import { AppText } from '@homekeep/ui';

import { useCareWebChrome } from './components/web-chrome';
import { TaskDialogActions } from './task-dialog-actions.web';
import { useTaskAction } from './hooks/use-task-action';

export function SkipTaskDialog({
  task,
  onClose,
}: {
  task: MaintenanceTask;
  onClose: () => void;
}): React.JSX.Element {
  const { DateField, Dialog, TextAreaField, services } = useCareWebChrome();
  const { submit, ...state } = useTaskAction(onClose);
  const [notes, setNotes] = useState('');
  const [nextDueDate, setNextDueDate] = useState(
    () => getNextDueDate(task, { status: 'skipped' }) ?? '',
  );

  const handleSubmit = () =>
    submit(
      () => services.maintenance.skip(task.id, { notes, nextDueDate: nextDueDate || undefined }),
      'Task skipped.',
    );

  return (
    <Dialog title={`Skip: ${task.title}`} onClose={onClose}>
      <AppText variant="body">It stays in the history as skipped.</AppText>
      <TextAreaField label="Reason" value={notes} onChange={setNotes} />
      {task.repeatIntervalDays ? (
        <DateField label="Next due date" value={nextDueDate} onChange={setNextDueDate} />
      ) : null}
      <TaskDialogActions label="Skip Task" {...state} onSubmit={handleSubmit} onClose={onClose} />
    </Dialog>
  );
}
