import { z } from 'zod';

function isRealIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

export const isoDateSchema = z
  .string()
  .trim()
  .refine(isRealIsoDate, 'Enter a valid date as YYYY-MM-DD');

export const currencyCodeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z]{3}$/, 'Use a 3-letter currency code, such as USD');

export const moneyAmountSchema = z
  .number({ invalid_type_error: 'Enter a valid amount' })
  .finite('Enter a valid amount')
  .nonnegative('Amount cannot be negative');
