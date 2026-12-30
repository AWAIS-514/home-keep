import type { User } from '../../schemas';

export interface AccountExportApiResult {
  exportedAt: string;
  profile: User;
}
