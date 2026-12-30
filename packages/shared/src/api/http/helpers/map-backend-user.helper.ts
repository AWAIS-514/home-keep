import { type Language, type PlatformRole, type User, userSchema } from '../../schemas';
import type { BackendSafeUserView } from '../types';

const ROLE_MAP: Record<BackendSafeUserView['role'], PlatformRole> = {
  user: 'user',
  content_editor: 'editor',
  admin: 'admin',
};

function toLanguage(locale: string): Language {
  return locale === 'en-GB' ? 'en-GB' : 'en-US';
}

export function mapBackendUser(backend: BackendSafeUserView): User {
  return userSchema.parse({
    id: backend.id,
    name: backend.name,
    email: backend.email,
    country: backend.country ?? 'US',
    timeZone: backend.timeZone || 'UTC',
    preferredCurrency: backend.preferredCurrency || 'USD',
    notifEmail: backend.notificationPreferences?.email ?? true,
    notifInApp: backend.notificationPreferences?.inApp ?? true,
    platformRole: ROLE_MAP[backend.role] ?? 'user',
    language: toLanguage(backend.locale),
    emailVerified: backend.emailVerifiedAt !== null && backend.accountStatus === 'active',
    onboarded: Boolean(backend.country),
  });
}
