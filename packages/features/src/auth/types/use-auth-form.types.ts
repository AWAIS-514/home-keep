import type { AuthMode } from '@homekeep/shared';

import type { ServiceRun } from '../../service-run.types';

export type { ServiceRun };

export interface UseAuthFormOptions {
  /** Called after a successful sign-in or sign-up. */
  onSessionOpened?: () => void | Promise<void>;
  initialMode?: AuthMode;
  initialEmail?: string;
  initialPassword?: string;
}
