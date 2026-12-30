import type { AxiosInstance } from 'axios';

import { AUTH_ENDPOINTS } from '../../constants';
import type { ProfileInput, User } from '../../schemas';
import { mapApiError, mapBackendUser } from '../helpers';
import type { BackendSafeUserView } from '../types';

export async function updateProfileApi(
  client: AxiosInstance,
  patch: Partial<ProfileInput>,
): Promise<User> {
  const payload: Record<string, unknown> = {};
  if (patch.name !== undefined) payload.name = patch.name.trim();
  if (patch.country !== undefined) payload.country = patch.country.trim().toUpperCase();
  if (patch.language !== undefined) payload.locale = patch.language;
  if (patch.timeZone !== undefined) payload.timeZone = patch.timeZone.trim();
  if (patch.preferredCurrency !== undefined) {
    payload.preferredCurrency = patch.preferredCurrency.trim().toUpperCase();
  }
  if (patch.notifEmail !== undefined || patch.notifInApp !== undefined) {
    payload.notificationPreferences = {
      ...(patch.notifEmail !== undefined ? { email: patch.notifEmail } : {}),
      ...(patch.notifInApp !== undefined ? { inApp: patch.notifInApp } : {}),
    };
  }

  try {
    const { data } = await client.patch<{ user: BackendSafeUserView }>(AUTH_ENDPOINTS.ME, payload);
    return mapBackendUser(data.user);
  } catch (error) {
    throw mapApiError(error);
  }
}
