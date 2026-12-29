import React, { useState } from 'react';
import { View } from 'react-native';

import {
  describeDaysLeft,
  formatCurrency,
  formatShortDate,
  getDaysRemaining,
  getMaintenanceCost,
  isOpenTask,
  type MaintenanceTask,
  useHomeKeepDataStore,
} from '@homekeep/shared';
import { AppButton, AppCard, AppText, StatusPill, usePalette } from '@homekeep/ui';

import { useCareWebChrome } from './components/web-chrome';
import { CompleteTaskDialog } from './complete-task-dialog.web';
import { DeleteTaskDialog } from './delete-task-dialog.web';
import { EditTaskDialog } from './edit-task-dialog.web';
import { getFinishedDate } from './helpers/get-finished-date.helper';
import { RescheduleTaskDialog } from './reschedule-task-dialog.web';
import { SkipTaskDialog } from './skip-task-dialog.web';
import type { TaskAction } from './types/task-action.types';

const DIALOGS = {
  complete: CompleteTaskDialog,
  skip: SkipTaskDialog,
  reschedule: RescheduleTaskDialog,
  edit: EditTaskDialog,
  delete: DeleteTaskDialog,
} as const;

/** Open tasks are listed by due date, finished ones newest first. */
export function TaskList({
  tasks,
  showAppliance = false,
}: {
  tasks: readonly MaintenanceTask[];
  showAppliance?: boolean;
}): React.JSX.Element {
  const { FormError, createLayoutStyles, showToast, services, useHouseholdAccess, useServiceAction } =
    useCareWebChrome();
  const layout = createLayoutStyles(usePalette());
  const appliances = useHomeKeepDataStore((s) => s.appliances);
  const { run, errorMsg } = useServiceAction();
  const { canEdit } = useHouseholdAccess();
  const [active, setActive] = useState<{ task: MaintenanceTask; action: TaskAction } | null>(null);
  const ActiveDialog = active && DIALOGS[active.action];

  const open = tasks.filter(isOpenTask).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const finished = tasks
    .filter((task) => !isOpenTask(task))
    .sort((a, b) => getFinishedDate(b).localeCompare(getFinishedDate(a)));

  const renderAction = (task: MaintenanceTask, action: TaskAction, label: string) => (
    <AppButton
      size="sm"
      label={label}
      accessibilityLabel={`${label}: ${task.title}`}
      variant={action === 'complete' ? 'secondary' : 'ghost'}
      onPress={() => setActive({ task, action })}
    />
  );

  const renderPill = (task: MaintenanceTask) => {
    if (task.status === 'completed') return <StatusPill label="Completed" tone="sage" />;
    if (task.status === 'skipped') return <StatusPill label="Skipped" tone="neutral" />;
    const days = getDaysRemaining(task.dueDate);
    return days < 0 ? (
      <StatusPill label={`Overdue, due ${describeDaysLeft(days)}`} tone="danger" />
    ) : (
      <StatusPill label={describeDaysLeft(days)} tone={days <= 7 ? 'copper' : 'neutral'} />
    );
  };

  const handleReopen = async (task: MaintenanceTask) => {
    const reopened = await run(() => services.maintenance.reopen(task.id));
    if (reopened) showToast('Task reopened.');
  };

  return (
    <View style={layout.card}>
      <FormError message={errorMsg} />
      {[...open, ...finished].map((task) => {
        const isOpen = isOpenTask(task);
        const cost = getMaintenanceCost(task);
        const details = [
          showAppliance
            ? (appliances.find((a) => a.id === task.applianceId)?.name ?? task.applianceName)
            : undefined,
          isOpen
            ? `Due ${formatShortDate(task.dueDate)}`
            : `${task.status === 'skipped' ? 'Skipped' : 'Done'} ${formatShortDate(getFinishedDate(task))}`,
          task.status === 'rescheduled' ? 'Rescheduled' : undefined,
          isOpen && task.repeatIntervalDays ? `Every ${task.repeatIntervalDays} days` : undefined,
          cost > 0 ? formatCurrency(cost, task.currency) : undefined,
        ];
        return (
          <AppCard key={task.id} style={layout.card}>
            <View style={layout.rowBetween}>
              <View style={layout.compactGap}>
                <AppText variant="bodyStrong">{task.title}</AppText>
                <AppText variant="caption" tone="muted">
                  {details.filter(Boolean).join(' • ')}
                </AppText>
              </View>
              {renderPill(task)}
            </View>
            {isOpen && task.description ? (
              <AppText variant="body">{task.description}</AppText>
            ) : null}
            {task.notes ? <AppText variant="body">{task.notes}</AppText> : null}
            {canEdit(task) ? (
              <View style={layout.linkRow}>
                {isOpen ? (
                  <>
                    {renderAction(task, 'complete', 'Complete')}
                    {renderAction(task, 'reschedule', 'Reschedule')}
                    {renderAction(task, 'skip', 'Skip')}
                    {renderAction(task, 'edit', 'Edit')}
                  </>
                ) : (
                  <AppButton
                    size="sm"
                    label="Reopen"
                    accessibilityLabel={`Reopen: ${task.title}`}
                    variant="ghost"
                    onPress={() => handleReopen(task)}
                  />
                )}
                {renderAction(task, 'delete', 'Delete')}
              </View>
            ) : null}
          </AppCard>
        );
      })}
      {active && ActiveDialog ? (
        <ActiveDialog task={active.task} onClose={() => setActive(null)} />
      ) : null}
    </View>
  );
}
