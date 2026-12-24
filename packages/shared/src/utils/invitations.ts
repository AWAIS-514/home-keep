import type { HouseholdInvitation } from '../api/schemas';
import { makeId } from './ids';
import { addDays } from './maintenance';
import { getTodayIso } from './region';

export const INVITATION_DAYS = 7;

/** Starts with the household, so the right one can be opened. The backend makes real tokens. */
export const createInvitationCode = (householdId: string): string =>
  `${householdId}.${makeId('inv')}${makeId('')}`;

export const getInvitedHouseholdId = (code: string): string => code.split('.')[0] ?? '';

export const getInvitationExpiry = (): string => addDays(getTodayIso(), INVITATION_DAYS);

export const isInvitationExpired = ({ expiresOn }: HouseholdInvitation): boolean =>
  expiresOn < getTodayIso();
