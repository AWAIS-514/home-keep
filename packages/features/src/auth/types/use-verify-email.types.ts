export interface UseVerifyEmailOptions {
  initialEmail?: string;
  onVerified?: () => void | Promise<void>;
  onSignedOut?: () => void | Promise<void>;
}
