import React, { useState } from 'react';

import { getNextDueDate, getTodayIso, type MaintenanceTask, parseAmount } from '@homekeep/shared';

import { useCareWebChrome } from './components/web-chrome';
import { TaskDialogActions } from './task-dialog-actions.web';
import { useTaskAction } from './hooks/use-task-action';

export function CompleteTaskDialog({
  task,
  onClose,
}: {
  task: MaintenanceTask;
  onClose: () => void;
}): React.JSX.Element {
  const { DateField, Dialog, TextAreaField, TextField, services } = useCareWebChrome();
  const { submit, ...state } = useTaskAction(onClose);
  const [date, setDate] = useState(getTodayIso);
  const [cost, setCost] = useState(task.estimatedCost ? String(task.estimatedCost) : '');
  const [notes, setNotes] = useState('');
  // Follows the completion date until the person picks another day.
  const [chosenNext, setChosenNext] = useState<string | null>(null);
  const suggestedNext = date ? getNextDueDate(task, { status: 'completed', date }) : undefined;

  const handleSubmit = () =>
    submit(
      () =>
        services.maintenance.complete(task.id, {
          date,
          cost: cost.trim() ? parseAmount(cost) : 0,
          notes,
          nextDueDate: chosenNext || undefined,
        }),
      'Task completed.',
    );

  return (
    <Dialog title={`Complete: ${task.title}`} onClose={onClose}>
      <DateField label="Done on" required max={getTodayIso()} value={date} onChange={setDate} />
      <TextField
        label={`Cost (${task.currency})`}
        inputMode="decimal"
        hint="Leave empty if it was free"
        value={cost}
        onChange={setCost}
      />
      <TextAreaField label="Notes" value={notes} onChange={setNotes} />
      {task.repeatIntervalDays ? (
        <DateField
          label="Next due date"
          hint={`Suggested: ${task.repeatIntervalDays} days later`}
          value={chosenNext ?? suggestedNext ?? ''}
          onChange={setChosenNext}
        />
      ) : null}
      <TaskDialogActions label="Save as Done" {...state} onSubmit={handleSubmit} onClose={onClose} />
    </Dialog>
  );
}
