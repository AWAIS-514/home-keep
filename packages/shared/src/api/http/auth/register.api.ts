import type { AxiosInstance } from 'axios';

import { AUTH_ENDPOINTS } from '../../constants';
import { type RegisterInput, registerInputSchema } from '../../schemas';
import { mapApiError, mapBackendUser } from '../helpers';
import type { BackendSafeUserView, RegisterResult } from '../types';

export async function registerApi(
  client: AxiosInstance,
  input: RegisterInput,
): Promise<RegisterResult> {
  const parsed = registerInputSchema.safeParse({
    name: input.name.trim(),
    email: input.email.trim(),
    password: input.password,
  });
  if (!parsed.success) {
    throw mapApiError(new Error(parsed.error.issues[0]?.message ?? 'Invalid sign-up details'));
  }

  try {
    const { data } = await client.post<{ message: string; user: BackendSafeUserView }>(
      AUTH_ENDPOINTS.REGISTER,
      parsed.data,
    );
    return {
      message: data.message,
      user: mapBackendUser(data.user),
    };
  } catch (error) {
    throw mapApiError(error);
  }
}
