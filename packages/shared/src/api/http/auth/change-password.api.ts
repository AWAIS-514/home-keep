import type { AxiosInstance } from 'axios';

import { AUTH_ENDPOINTS } from '../../constants';
import { registerInputSchema } from '../../schemas';
import { mapApiError } from '../helpers';
import type { ChangePasswordInput } from '../types';

export async function changePasswordApi(
  client: AxiosInstance,
  input: ChangePasswordInput,
): Promise<void> {
  if (!input.currentPassword) {
    throw mapApiError(new Error('Current password is required.'));
  }
  const parsed = registerInputSchema.shape.password.safeParse(input.newPassword);
  if (!parsed.success) {
    throw mapApiError(new Error(parsed.error.issues[0]?.message ?? 'Invalid new password'));
  }

  try {
    await client.patch<{ ok: boolean }>(AUTH_ENDPOINTS.CHANGE_PASSWORD, {
      currentPassword: input.currentPassword,
      newPassword: parsed.data,
    });
  } catch (error) {
    throw mapApiError(error);
  }
}
