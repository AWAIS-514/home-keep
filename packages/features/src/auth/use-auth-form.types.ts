import type { ServiceRun } from '../service-run.types';

export type { ServiceRun };

export interface UseAuthFormOptions {
  /** Called after a successful sign-in or sign-up. */
  onSessionOpened?: () => void | Promise<void>;
  initialEmail?: string;
  initialPassword?: string;
}
