import type { AxiosInstance } from 'axios';

import { AUTH_ENDPOINTS } from '../../constants';
import { type VerifyEmailInput, verifyEmailInputSchema } from '../../schemas';
import { mapApiError, mapBackendUser } from '../helpers';
import type { AuthSessionResult, BackendSafeUserView } from '../types';

export async function verifyEmailApi(
  client: AxiosInstance,
  input: VerifyEmailInput,
): Promise<AuthSessionResult> {
  const parsed = verifyEmailInputSchema.safeParse({
    email: input.email.trim(),
    code: input.code.trim(),
  });
  if (!parsed.success) {
    throw mapApiError(
      new Error(parsed.error.issues[0]?.message ?? 'Enter a valid email and 6-digit code'),
    );
  }

  try {
    const { data } = await client.post<{
      accessToken: string;
      refreshToken: string;
      expiresIn: number;
      user: BackendSafeUserView;
    }>(AUTH_ENDPOINTS.VERIFY_EMAIL, parsed.data);
    return {
      tokens: { accessToken: data.accessToken, refreshToken: data.refreshToken },
      expiresIn: data.expiresIn,
      user: mapBackendUser(data.user),
    };
  } catch (error) {
    throw mapApiError(error);
  }
}
