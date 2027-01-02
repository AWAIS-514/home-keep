import type { AxiosInstance } from 'axios';

import { AUTH_ENDPOINTS } from '../../constants';
import type { ProfileInput, User } from '../../schemas';
import { mapApiError, mapBackendUser } from '../helpers';
import type { BackendSafeUserView } from '../types';
import { getMeApi } from './get-me.api';

export async function updateProfileApi(
  client: AxiosInstance,
  patch: Partial<ProfileInput>,
): Promise<User> {
  const payload: Record<string, unknown> = {};
  if (patch.name !== undefined) payload.name = patch.name.trim();
  if (patch.country !== undefined) {
    const trimmedCountry = patch.country.trim().toUpperCase();
    payload.country = trimmedCountry || null;
  }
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
    if (Object.keys(payload).length === 0) {
      return await getMeApi(client);
    }
    const { data } = await client.patch<{ user: BackendSafeUserView }>(AUTH_ENDPOINTS.ME, payload);
    return mapBackendUser(data.user);
  } catch (error) {
    throw mapApiError(error);
  }
}
