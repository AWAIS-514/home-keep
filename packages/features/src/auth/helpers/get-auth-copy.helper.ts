import type { AuthMode } from '@homekeep/shared';

const AUTH_COPY: Record<AuthMode, { title: string; ctaLabel: string }> = {
  signin: { title: 'Sign in to HomeKeep', ctaLabel: 'Sign In' },
  signup: { title: 'Create your HomeKeep account', ctaLabel: 'Create Account' },
  verify: { title: 'Verify your email', ctaLabel: 'Confirm Email' },
  forgot: { title: 'Forgot your password?', ctaLabel: 'Send Reset Code' },
  reset: { title: 'Reset your password', ctaLabel: 'Update Password' },
};

export function getAuthCopy(mode: AuthMode): { title: string; ctaLabel: string } {
  return AUTH_COPY[mode];
}
