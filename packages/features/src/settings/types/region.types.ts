import type { User } from '@homekeep/shared';

export type RegionValues = Pick<User, 'country' | 'timeZone' | 'preferredCurrency' | 'language'>;

export interface RegionOption {
  value: string;
  label: string;
}
