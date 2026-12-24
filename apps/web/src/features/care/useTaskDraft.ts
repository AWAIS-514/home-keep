import { useState } from 'react';

import {
  type MaintenanceInput,
  type MaintenanceTask,
  parseAmount,
  useAuthStore,
} from '@homekeep/shared';

/** Value of the repeat choice that lets the person type a number of days. */
export const CUSTOM_REPEAT = 'custom';
const REPEAT_DAYS = [7, 14, 30, 60, 90, 180, 365];

export const REPEAT_OPTIONS = [
  { value: '', label: 'Does not repeat' },
  ...REPEAT_DAYS.map((days) => ({ value: String(days), label: `Every ${days} days` })),
  { value: CUSTOM_REPEAT, label: 'Another number of days' },
];

const toRepeat = (days?: number) => {
  if (!days) return { repeat: '', customDays: '' };
  return REPEAT_DAYS.includes(days)
    ? { repeat: String(days), customDays: '' }
    : { repeat: CUSTOM_REPEAT, customDays: String(days) };
};

export function useTaskDraft(task?: MaintenanceTask, applianceId: string = '') {
  const preferredCurrency = useAuthStore((s) => s.user?.preferredCurrency) ?? 'USD';
  const createDraft = () => ({
    applianceId: task?.applianceId ?? applianceId,
    title: task?.title ?? '',
    description: task?.description ?? '',
    dueDate: task?.dueDate ?? '',
    estimate: task?.estimatedCost ? String(task.estimatedCost) : '',
    ...toRepeat(task?.repeatIntervalDays),
  });
  const [draft, setDraft] = useState(createDraft);
  const setField = (patch: Partial<typeof draft>) =>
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
