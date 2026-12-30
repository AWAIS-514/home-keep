import { z } from 'zod';

export const authModeSchema = z.enum(['signin', 'signup', 'verify', 'forgot', 'reset']);

// Platform role, separate from the household role held by each member (SRS Section 3).
export const platformRoleSchema = z.enum(['user', 'editor', 'admin']);

export const languageSchema = z.enum(['en-US', 'en-GB']);

export const userSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  email: z.string().email(),
  country: z.string().default('US'),
  timeZone: z.string().default('UTC'),
  preferredCurrency: z.string().default('USD'),
  notifEmail: z.boolean().default(true),
  notifInApp: z.boolean().default(true),
  platformRole: platformRoleSchema.default('user'),
  language: languageSchema.default('en-US'),
  emailVerified: z.boolean().default(false),
  onboarded: z.boolean().default(false),
  notifReturn: z.boolean().default(true),
  notifWarranty: z.boolean().default(true),
  notifMaintenance: z.boolean().default(true),
  reminderLeadDays: z.number().int().min(1).max(90).default(7),
});

export const authTokensSchema = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
});

export const authSessionResponseSchema = z.object({
  user: userSchema,
  tokens: authTokensSchema,
});

export const signInInputSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const registerInputSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export const forgotPasswordInputSchema = z.object({
  email: z.string().email('Enter a valid email address'),
});

export const resetPasswordInputSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  code: z.string().min(4, 'Enter the 6-digit verification code'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters'),
});

export const verifyEmailInputSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  code: z.string().trim().regex(/^\d{6}$/, 'Enter the 6-digit verification code'),
});

export type AuthMode = z.infer<typeof authModeSchema>;
export type PlatformRole = z.infer<typeof platformRoleSchema>;
export type Language = z.infer<typeof languageSchema>;
export type User = z.infer<typeof userSchema>;
export type AuthTokens = z.infer<typeof authTokensSchema>;
export type AuthSessionResponse = z.infer<typeof authSessionResponseSchema>;
export type SignInInput = z.infer<typeof signInInputSchema>;
export type RegisterInput = z.infer<typeof registerInputSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordInputSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordInputSchema>;
export type VerifyEmailInput = z.infer<typeof verifyEmailInputSchema>;
