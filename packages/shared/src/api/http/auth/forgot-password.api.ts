import type { AxiosInstance } from 'axios';

import { AUTH_ENDPOINTS } from '../../constants';
import { type ForgotPasswordInput, forgotPasswordInputSchema } from '../../schemas';
import { mapApiError } from '../helpers';

export async function forgotPasswordApi(
  client: AxiosInstance,
  input: ForgotPasswordInput,
): Promise<string> {
  const parsed = forgotPasswordInputSchema.safeParse({ email: input.email.trim() });
  if (!parsed.success) {
    throw mapApiError(new Error(parsed.error.issues[0]?.message ?? 'Enter a valid email address'));
  }

  try {
    const { data } = await client.post<{ message: string }>(
      AUTH_ENDPOINTS.FORGOT_PASSWORD,
      parsed.data,
    );
    return data.message;
  } catch (error) {
    throw mapApiError(error);
  }
}
