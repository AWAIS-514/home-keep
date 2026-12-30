import type { AuthTokens, User } from '../../schemas';

export interface AuthSessionResult {
  tokens: AuthTokens;
  expiresIn: number;
  user: User;
}
