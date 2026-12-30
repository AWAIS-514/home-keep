import type { AxiosInstance } from 'axios';

import { AUTH_ENDPOINTS } from '../../constants';
import { type SignInInput, signInInputSchema } from '../../schemas';
import { mapApiError, mapBackendUser } from '../helpers';
import type { AuthSessionResult, BackendSafeUserView } from '../types';

export async function loginApi(
  client: AxiosInstance,
  input: SignInInput,
): Promise<AuthSessionResult> {
  const parsed = signInInputSchema.safeParse({
    email: input.email.trim(),
    password: input.password,
  });
  if (!parsed.success) {
    throw mapApiError(new Error(parsed.error.issues[0]?.message ?? 'Invalid sign-in details'));
  }

  try {
    const { data } = await client.post<{
      accessToken: string;
      refreshToken: string;
      expiresIn: number;
      user: BackendSafeUserView;
    }>(AUTH_ENDPOINTS.LOGIN, parsed.data);
    return {
      tokens: { accessToken: data.accessToken, refreshToken: data.refreshToken },
      expiresIn: data.expiresIn,
      user: mapBackendUser(data.user),
    };
  } catch (error) {
    throw mapApiError(error);
  }
}
