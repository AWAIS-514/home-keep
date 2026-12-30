import type { AxiosInstance } from 'axios';

import { AUTH_ENDPOINTS } from '../../constants';
import { type ResetPasswordInput, resetPasswordInputSchema } from '../../schemas';
import { mapApiError } from '../helpers';

export async function resetPasswordApi(
  client: AxiosInstance,
  input: ResetPasswordInput,
): Promise<string> {
  const parsed = resetPasswordInputSchema.safeParse({
    email: input.email.trim(),
    code: input.code.trim(),
    newPassword: input.newPassword,
  });
  if (!parsed.success) {
    throw mapApiError(new Error(parsed.error.issues[0]?.message ?? 'Invalid reset details'));
  }

  try {
    const { data } = await client.post<{ message: string }>(
      AUTH_ENDPOINTS.RESET_PASSWORD,
      parsed.data,
    );
    return data.message;
  } catch (error) {
    throw mapApiError(error);
  }
}
