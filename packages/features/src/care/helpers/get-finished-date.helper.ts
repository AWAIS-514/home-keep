import type { MaintenanceTask } from '@homekeep/shared';

export function getFinishedDate(task: MaintenanceTask): string {
  return task.finishedDate ?? task.dueDate;
}
