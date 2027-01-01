export interface BackendMaintenanceTaskDto {
  id: string;
  userId: string;
  applianceId: string;
  templateId: string | null;
  title: string;
  notes: string | null;
  scheduleType: 'one_time' | 'recurring';
  intervalDays: number | null;
  dueAt: string;
  status: 'pending' | 'completed' | 'skipped' | 'cancelled';
  completedAt: string | null;
  estimatedCost: string | number | null;
  actualCost: string | number | null;
  currency: string;
  createdAt: string;
  updatedAt: string;
}
