import React, { useState } from 'react';
import { View } from 'react-native';

import { getNextDueDate, getTodayIso, type MaintenanceTask, parseAmount } from '@homekeep/shared';
import { AppButton, AppText, usePalette } from '@homekeep/ui';

import { DateField, Dialog, FormError, TextAreaField, TextField } from '../../components';
import { showToast } from '../../core/feedback';
import { services, useServiceAction } from '../../core/services';
import { createWebLayoutStyles } from '../../styles/layout.styles';
import { TaskFields } from './TaskFields';
import { useTaskDraft } from './useTaskDraft';

export type TaskAction = 'complete' | 'skip' | 'reschedule' | 'edit' | 'delete';

interface TaskDialogProps {
  task: MaintenanceTask;
  onClose: () => void;
}

function useTaskAction(onClose: () => void) {
  const { run, errorMsg, isPending } = useServiceAction();
  const submit = async (action: () => Promise<void>, message: string) => {
    if (!(await run(action))) return;
    showToast(message);
    onClose();
  };
  return { submit, errorMsg, isPending };
}

function DialogActions({
  label,
  isPending,
  errorMsg,
  onSubmit,
  onClose,
}: {
  label: string;
  isPending: boolean;
  errorMsg: string;
  onSubmit: () => void;
  onClose: () => void;
}): React.JSX.Element {
  const layout = createWebLayoutStyles(usePalette());
  return (
    <>
      <FormError message={errorMsg} />
      <View style={layout.linkRow}>
        <AppButton label={label} loading={isPending} onPress={onSubmit} />
        <AppButton label="Cancel" variant="secondary" onPress={onClose} />
      </View>
    </>
  );
}

export function CompleteTaskDialog({ task, onClose }: TaskDialogProps): React.JSX.Element {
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
      <DialogActions label="Save as Done" {...state} onSubmit={handleSubmit} onClose={onClose} />
    </Dialog>
  );
}

export function SkipTaskDialog({ task, onClose }: TaskDialogProps): React.JSX.Element {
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
      <DialogActions label="Skip Task" {...state} onSubmit={handleSubmit} onClose={onClose} />
    </Dialog>
  );
}

export function RescheduleTaskDialog({ task, onClose }: TaskDialogProps): React.JSX.Element {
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
      <DialogActions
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

export function EditTaskDialog({ task, onClose }: TaskDialogProps): React.JSX.Element {
  const { submit, ...state } = useTaskAction(onClose);
  const form = useTaskDraft(task);

  return (
    <Dialog title="Edit task" onClose={onClose}>
      <TaskFields form={form} />
      <DialogActions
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

export function DeleteTaskDialog({ task, onClose }: TaskDialogProps): React.JSX.Element {
  const { submit, ...state } = useTaskAction(onClose);
  return (
    <Dialog title="Delete this task?" onClose={onClose}>
      <AppText variant="body">
        “{task.title}” and its cost will be removed for good. Other rounds of it stay.
      </AppText>
      <DialogActions
        label="Delete Task"
        {...state}
        onSubmit={() => submit(() => services.maintenance.remove(task.id), 'Task deleted.')}
        onClose={onClose}
      />
    </Dialog>
  );
}
