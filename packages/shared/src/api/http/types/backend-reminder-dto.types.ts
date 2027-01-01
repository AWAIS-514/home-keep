export interface BackendReminderDto {
  id: string;
  userId: string;
  applianceId: string | null;
  warrantyId: string | null;
  returnWindowId: string | null;
  type: 'warranty_expiry' | 'return_deadline' | 'maintenance' | 'custom';
  title: string;
  message: string | null;
  channel: 'in_app' | 'email' | 'both';
  scheduledFor: string;
  status: 'pending' | 'sent' | 'cancelled' | 'failed';
  sentAt: string | null;
  readAt: string | null;
  lastError: string | null;
  createdAt: string;
  updatedAt: string;
}
