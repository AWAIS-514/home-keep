import type { AuthMode } from '@homekeep/shared';

export interface AuthViewProps {
  notice?: string;
  initialMode?: AuthMode;
}
