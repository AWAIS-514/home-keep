import type { z } from 'zod';

import type { User } from '../../api/schemas';
import { useAuthStore, useHomeKeepDataStore } from '../../state';
import {
  canEditRecord,
  getHouseholdAccess,
  type HouseholdAccess,
  type OwnedRecord,
} from '../../utils';
import { ServiceError } from '../service-error';

export function requireUser(): User {
  const { user } = useAuthStore.getState();
  if (!user) throw new ServiceError('unauthenticated', 'Sign in to continue.');
  return user;
}

export function requireAccess(): HouseholdAccess {
  const access = getHouseholdAccess(useHomeKeepDataStore.getState().members, requireUser().id);
  if (!access) throw new ServiceError('forbidden', 'You are not in this household.');
  return access;
}

export function requireEditable<T extends OwnedRecord>(record: T): T {
  if (!canEditRecord(requireAccess(), record)) {
    throw new ServiceError(
      'forbidden',
      'You can look at this record but not change it. Ask the household owner.',
    );
  }
  return record;
}

export function validate<T>(schema: z.ZodType<T, z.ZodTypeDef, unknown>, input: unknown): T {
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    throw new ServiceError(
      'invalid_input',
      parsed.error.issues[0]?.message ?? 'Check the details and try again.',
    );
  }
  return parsed.data;
}
