import axios from 'axios';
import { describe, expect, it, vi } from 'vitest';

import {
  AUTH_ENDPOINTS,
  changePasswordApi,
  checkApiHealth,
  createApiClient,
  createAuthRequestInterceptor,
  createAuthResponseInterceptor,
  deleteAccountApi,
  exportDataApi,
  forgotPasswordApi,
  getMeApi,
  loginApi,
  logoutApi,
  mapApiError,
  mapBackendUser,
  registerApi,
  resendVerificationApi,
  resetPasswordApi,
  type TokenStorageAdapter,
  updateProfileApi,
  verifyEmailApi,
} from '../../..';

describe('http foundation', () => {
  it('maps backend SafeUserView to frontend User', () => {
    const user = mapBackendUser({
      id: 'usr-1',
      name: 'Amina Tariq',
      email: 'amina@example.com',
      role: 'content_editor',
      accountStatus: 'active',
      emailVerifiedAt: '2026-12-30T00:00:00.000Z',
      country: 'PK',
      locale: 'en-GB',
      timeZone: 'Asia/Karachi',
      preferredCurrency: 'PKR',
      notificationPreferences: { email: false, inApp: true },
    });

    expect(user.platformRole).toBe('editor');
    expect(user.language).toBe('en-GB');
    expect(user.emailVerified).toBe(true);
    expect(user.onboarded).toBe(true);
    expect(user.notifEmail).toBe(false);
    expect(user.notifInApp).toBe(true);
  });

  it('attaches Bearer token on private endpoints and skips public auth endpoints', async () => {
    const storage: TokenStorageAdapter = {
      getTokens: () => ({ accessToken: 'acc-123', refreshToken: 'ref-123' }),
      setTokens: vi.fn(),
      clearTokens: vi.fn(),
    };
    const interceptor = createAuthRequestInterceptor(storage);

    const privateReq = await interceptor({
      url: AUTH_ENDPOINTS.ME,
      headers: new axios.AxiosHeaders(),
    } as never);
    expect(privateReq.headers.get('Authorization')).toBe('Bearer acc-123');

    const publicReq = await interceptor({
      url: AUTH_ENDPOINTS.LOGIN,
      headers: new axios.AxiosHeaders(),
    } as never);
    expect(publicReq.headers.has('Authorization')).toBe(false);
  });

  it('performs single-flight refresh on 401 and retries once', async () => {
    const storage: TokenStorageAdapter = {
      getTokens: vi.fn().mockResolvedValue({ accessToken: 'old-acc', refreshToken: 'old-ref' }),
      setTokens: vi.fn().mockResolvedValue(undefined),
      clearTokens: vi.fn().mockResolvedValue(undefined),
      onSessionExpired: vi.fn(),
    };

    const client = createApiClient({ baseURL: 'http://localhost:4000' });
    const postSpy = vi
      .spyOn(axios, 'post')
      .mockResolvedValue({ data: { accessToken: 'new-acc', refreshToken: 'new-ref' } });
    const requestSpy = vi.spyOn(client, 'request').mockResolvedValue({ data: { ok: true } });

    const { onRejected } = createAuthResponseInterceptor(client, 'http://localhost:4000', storage);
    const error = {
      response: { status: 401 },
      config: { url: AUTH_ENDPOINTS.ME, headers: new axios.AxiosHeaders() },
    } as never;

    const result = await onRejected?.(error);
    expect(postSpy).toHaveBeenCalledTimes(1);
    expect(storage.setTokens).toHaveBeenCalledWith({
      accessToken: 'new-acc',
      refreshToken: 'new-ref',
    });
    expect(requestSpy).toHaveBeenCalledTimes(1);
    expect(result).toEqual({ data: { ok: true } });

    postSpy.mockRestore();
    requestSpy.mockRestore();
  });

  it('maps Axios backend errors to ServiceError', () => {
    const err = new axios.AxiosError('Forbidden', 'ERR_BAD_RESPONSE', undefined, undefined, {
      status: 403,
      statusText: 'Forbidden',
      headers: {},
      config: { headers: new axios.AxiosHeaders() },
      data: { error: 'email_not_verified', message: 'Please verify your email before signing in.' },
    });

    const mapped = mapApiError(err);
    expect(mapped.code).toBe('forbidden');
    expect(mapped.message).toBe('Please verify your email before signing in.');
  });

  it('calls GET /health via checkApiHealth', async () => {
    const client = createApiClient({ baseURL: 'http://localhost:4000' });
    const getSpy = vi.spyOn(client, 'get').mockResolvedValue({
      data: { ok: true, service: 'homekeep-backend', database: 'connected', redis: 'disabled' },
    });

    const res = await checkApiHealth(client);
    expect(getSpy).toHaveBeenCalledWith(AUTH_ENDPOINTS.HEALTH);
    expect(res.ok).toBe(true);
    getSpy.mockRestore();
  });

  it('registers a user via registerApi and maps the returned user', async () => {
    const client = createApiClient({ baseURL: 'http://localhost:4000' });
    const postSpy = vi.spyOn(client, 'post').mockResolvedValue({
      data: {
        message: 'Account created. Please check your email for the 6-digit verification code.',
        user: {
          id: 'usr-reg-1',
          name: 'Test User',
          email: 'test@example.com',
          role: 'user',
          accountStatus: 'pending_verification',
          emailVerifiedAt: null,
          country: null,
          locale: 'en',
          timeZone: 'UTC',
          preferredCurrency: 'USD',
          notificationPreferences: { email: true, inApp: true },
        },
      },
    });

    const result = await registerApi(client, {
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
    });

    expect(postSpy).toHaveBeenCalledWith(AUTH_ENDPOINTS.REGISTER, {
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
    });
    expect(result.user.emailVerified).toBe(false);
    expect(result.user.onboarded).toBe(false);
    postSpy.mockRestore();
  });

  it('resends verification and verifies email with tokens', async () => {
    const client = createApiClient({ baseURL: 'http://localhost:4000' });
    const resendSpy = vi
      .spyOn(client, 'post')
      .mockResolvedValueOnce({
        data: { message: 'If the account requires verification, a 6-digit code has been sent.' },
      })
      .mockResolvedValueOnce({
        data: {
          accessToken: 'acc-verified',
          refreshToken: 'ref-verified',
          expiresIn: 900,
          user: {
            id: 'usr-reg-1',
            name: 'Test User',
            email: 'test@example.com',
            role: 'user',
            accountStatus: 'active',
            emailVerifiedAt: '2026-12-30T07:22:00.000Z',
            country: null,
            locale: 'en',
            timeZone: 'UTC',
            preferredCurrency: 'USD',
            notificationPreferences: { email: true, inApp: true },
          },
        },
      });

    const msg = await resendVerificationApi(client, 'test@example.com');
    expect(msg).toContain('6-digit code');

    const session = await verifyEmailApi(client, { email: 'test@example.com', code: '123456' });
    expect(session.tokens).toEqual({ accessToken: 'acc-verified', refreshToken: 'ref-verified' });
    expect(session.user.emailVerified).toBe(true);
    resendSpy.mockRestore();
  });

  it('logs in via loginApi and maps tokens + user', async () => {
    const client = createApiClient({ baseURL: 'http://localhost:4000' });
    const postSpy = vi.spyOn(client, 'post').mockResolvedValue({
      data: {
        accessToken: 'acc-login',
        refreshToken: 'ref-login',
        expiresIn: 900,
        user: {
          id: 'usr-login-1',
          name: 'Test User',
          email: 'test@example.com',
          role: 'admin',
          accountStatus: 'active',
          emailVerifiedAt: '2026-12-30T07:22:00.000Z',
          country: 'US',
          locale: 'en',
          timeZone: 'UTC',
          preferredCurrency: 'USD',
          notificationPreferences: { email: true, inApp: false },
        },
      },
    });

    const session = await loginApi(client, {
      email: 'test@example.com',
      password: 'password123',
    });
    expect(postSpy).toHaveBeenCalledWith(AUTH_ENDPOINTS.LOGIN, {
      email: 'test@example.com',
      password: 'password123',
    });
    expect(session.tokens).toEqual({ accessToken: 'acc-login', refreshToken: 'ref-login' });
    expect(session.user.platformRole).toBe('admin');
    expect(session.user.notifInApp).toBe(false);
    postSpy.mockRestore();
  });

  it('fetches current user via getMeApi', async () => {
    const client = createApiClient({ baseURL: 'http://localhost:4000' });
    const getSpy = vi.spyOn(client, 'get').mockResolvedValue({
      data: {
        user: {
          id: 'usr-me-1',
          name: 'Me User',
          email: 'me@example.com',
          role: 'user',
          accountStatus: 'active',
          emailVerifiedAt: '2026-12-30T07:22:00.000Z',
          country: 'PK',
          locale: 'en-US',
          timeZone: 'Asia/Karachi',
          preferredCurrency: 'PKR',
          notificationPreferences: { email: true, inApp: true },
        },
      },
    });

    const me = await getMeApi(client);
    expect(getSpy).toHaveBeenCalledWith(AUTH_ENDPOINTS.ME);
    expect(me.id).toBe('usr-me-1');
    expect(me.country).toBe('PK');
    expect(me.emailVerified).toBe(true);
    getSpy.mockRestore();
  });

  it('logs out via logoutApi', async () => {
    const client = createApiClient({ baseURL: 'http://localhost:4000' });
    const postSpy = vi.spyOn(client, 'post').mockResolvedValue({ data: { ok: true } });

    await logoutApi(client);
    expect(postSpy).toHaveBeenCalledWith(AUTH_ENDPOINTS.LOGOUT);
    postSpy.mockRestore();
  });

  it('requests and completes password reset via forgotPasswordApi and resetPasswordApi', async () => {
    const client = createApiClient({ baseURL: 'http://localhost:4000' });
    const postSpy = vi
      .spyOn(client, 'post')
      .mockResolvedValueOnce({
        data: { message: 'If an active account exists for this email, a 6-digit reset code has been sent.' },
      })
      .mockResolvedValueOnce({
        data: { message: 'Password reset successful. Please sign in with your new password.' },
      });

    const forgotMsg = await forgotPasswordApi(client, { email: 'test@example.com' });
    expect(forgotMsg).toContain('6-digit reset code');

    const resetMsg = await resetPasswordApi(client, {
      email: 'test@example.com',
      code: '123456',
      newPassword: 'newpassword123',
    });
    expect(resetMsg).toContain('Password reset successful');
    postSpy.mockRestore();
  });

  it('updates profile via updateProfileApi and maps frontend fields to backend payload', async () => {
    const client = createApiClient({ baseURL: 'http://localhost:4000' });
    const patchSpy = vi.spyOn(client, 'patch').mockResolvedValue({
      data: {
        user: {
          id: 'usr-me-1',
          name: 'Updated Name',
          email: 'me@example.com',
          role: 'user',
          accountStatus: 'active',
          emailVerifiedAt: '2026-12-30T07:22:00.000Z',
          country: 'PK',
          locale: 'en-GB',
          timeZone: 'Asia/Karachi',
          preferredCurrency: 'PKR',
          notificationPreferences: { email: false, inApp: true },
        },
      },
    });

    const updated = await updateProfileApi(client, {
      name: 'Updated Name',
      country: 'pk',
      language: 'en-GB',
      preferredCurrency: 'pkr',
      notifEmail: false,
    });

    expect(patchSpy).toHaveBeenCalledWith(AUTH_ENDPOINTS.ME, {
      name: 'Updated Name',
      country: 'PK',
      locale: 'en-GB',
      preferredCurrency: 'PKR',
      notificationPreferences: { email: false },
    });
    expect(updated.language).toBe('en-GB');
    expect(updated.notifEmail).toBe(false);
    patchSpy.mockRestore();
  });

  it('changes password via changePasswordApi', async () => {
    const client = createApiClient({ baseURL: 'http://localhost:4000' });
    const patchSpy = vi.spyOn(client, 'patch').mockResolvedValue({ data: { ok: true } });

    await changePasswordApi(client, {
      currentPassword: 'old-password-1',
      newPassword: 'new-password-1',
    });
    expect(patchSpy).toHaveBeenCalledWith(AUTH_ENDPOINTS.CHANGE_PASSWORD, {
      currentPassword: 'old-password-1',
      newPassword: 'new-password-1',
    });
    patchSpy.mockRestore();
  });

  it('exports account data via exportDataApi', async () => {
    const client = createApiClient({ baseURL: 'http://localhost:4000' });
    const getSpy = vi.spyOn(client, 'get').mockResolvedValue({
      data: {
        exportedAt: '2026-12-30T07:31:00.000Z',
        account: {
          id: 'usr-exp-1',
          name: 'Export User',
          email: 'export@example.com',
          role: 'user',
          accountStatus: 'active',
          emailVerifiedAt: '2026-12-30T07:22:00.000Z',
          country: 'US',
          locale: 'en-US',
          timeZone: 'UTC',
          preferredCurrency: 'USD',
          notificationPreferences: { email: true, inApp: true },
        },
      },
    });

    const exported = await exportDataApi(client);
    expect(getSpy).toHaveBeenCalledWith(AUTH_ENDPOINTS.EXPORT_DATA);
    expect(exported.exportedAt).toBe('2026-12-30T07:31:00.000Z');
    expect(exported.profile.email).toBe('export@example.com');
    getSpy.mockRestore();
  });

  it('deletes account via deleteAccountApi with password body', async () => {
    const client = createApiClient({ baseURL: 'http://localhost:4000' });
    const deleteSpy = vi.spyOn(client, 'delete').mockResolvedValue({
      data: { message: 'Account deleted and personal data anonymized.' },
    });

    const msg = await deleteAccountApi(client, 'my-password-1');
    expect(deleteSpy).toHaveBeenCalledWith(AUTH_ENDPOINTS.ME, {
      data: { password: 'my-password-1' },
    });
    expect(msg).toContain('Account deleted');
    deleteSpy.mockRestore();
  });
});
