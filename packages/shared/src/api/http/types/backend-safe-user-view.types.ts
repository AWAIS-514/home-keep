export interface BackendSafeUserView {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'content_editor' | 'admin';
  accountStatus: 'pending_verification' | 'active' | 'suspended' | 'deleted';
  emailVerifiedAt: string | null;
  country: string | null;
  locale: string;
  timeZone: string;
  preferredCurrency: string;
  notificationPreferences?: {
    email?: boolean;
    inApp?: boolean;
  } | null;
}
