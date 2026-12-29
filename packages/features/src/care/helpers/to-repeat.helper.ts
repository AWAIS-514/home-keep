import { CUSTOM_REPEAT, REPEAT_DAY_CHOICES } from '../types/task-draft.types';

export function toRepeat(days?: number): { repeat: string; customDays: string } {
  if (!days) return { repeat: '', customDays: '' };
  return REPEAT_DAY_CHOICES.includes(days)
    ? { repeat: String(days), customDays: '' }
    : { repeat: CUSTOM_REPEAT, customDays: String(days) };
}
