import type { User } from '../../schemas';

export interface RegisterResult {
  message: string;
  user: User;
}
