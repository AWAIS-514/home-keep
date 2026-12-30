export const AUTH_ENDPOINTS = {
  HEALTH: '/health',
  REGISTER: '/api/v1/auth/register',
  VERIFY_EMAIL: '/api/v1/auth/verify-email',
  RESEND_VERIFICATION: '/api/v1/auth/resend-verification',
  LOGIN: '/api/v1/auth/login',
  REFRESH: '/api/v1/auth/refresh',
  LOGOUT: '/api/v1/auth/logout',
  FORGOT_PASSWORD: '/api/v1/auth/forgot-password',
  RESET_PASSWORD: '/api/v1/auth/reset-password',
  CHANGE_PASSWORD: '/api/v1/auth/password',
  ME: '/api/v1/auth/me',
  EXPORT_DATA: '/api/v1/auth/me/export',
} as const;
