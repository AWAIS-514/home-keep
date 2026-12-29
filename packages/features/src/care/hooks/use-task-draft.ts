import { useState } from 'react';

import {
  type MaintenanceInput,
  type MaintenanceTask,
  parseAmount,
  useAuthStore,
} from '@homekeep/shared';

import { CUSTOM_REPEAT, type TaskDraftFields } from '../types/task-draft.types';
import { toRepeat } from '../helpers/to-repeat.helper';

export function useTaskDraft(task?: MaintenanceTask, applianceId: string = '') {
  const preferredCurrency = useAuthStore((s) => s.user?.preferredCurrency) ?? 'USD';
  const createDraft = (): TaskDraftFields => ({
    applianceId: task?.applianceId ?? applianceId,
    title: task?.title ?? '',
    description: task?.description ?? '',
    dueDate: task?.dueDate ?? '',
    estimate: task?.estimatedCost ? String(task.estimatedCost) : '',
    ...toRepeat(task?.repeatIntervalDays),
  });
  const [draft, setDraft] = useState(createDraft);
  const setField = (patch: Partial<TaskDraftFields>) =>
    setDraft((current) => ({ ...current, ...patch }));

  const getInterval = (): number | undefined => {
    if (!draft.repeat) return undefined;
    const days = draft.repeat === CUSTOM_REPEAT ? draft.customDays.trim() : draft.repeat;
    return days ? Number(days) : Number.NaN;
  };

  return {
    draft,
    setField,
    applyTemplate: (title: string, days: number) => setField({ title, ...toRepeat(days) }),
    reset: () => setDraft((current) => ({ ...createDraft(), applianceId: current.applianceId })),
    toInput: (): MaintenanceInput => ({
      applianceId: draft.applianceId,
      title: draft.title,
      description: draft.description,
      dueDate: draft.dueDate,
      repeatIntervalDays: getInterval(),
      estimatedCost: draft.estimate.trim() ? parseAmount(draft.estimate) : 0,
      currency: task?.currency ?? preferredCurrency,
    }),
    currency: task?.currency ?? preferredCurrency,
  };
}

export type TaskDraft = ReturnType<typeof useTaskDraft>;
