# HomeKeep API & TanStack Query Structure

How HTTP API integration and TanStack Query are organized in HomeKeep, combining the Navitas `data-access` blueprint with HomeKeep's strict **one primary export per file** and **kebab-case** rules.

---

## Folder Layout (`packages/shared/src/`)

```text
packages/shared/src/
├── api/
│   ├── constants/
│   │   ├── auth-endpoints.ts                # AUTH_ENDPOINTS path constants
│   │   └── index.ts
│   ├── schemas/                             # Zod input & DTO validation schemas
│   └── http/
│       ├── types/                           # One type/interface per *.types.ts file
│       │   ├── account-export-api-result.types.ts
│       │   ├── api-client-options.types.ts
│       │   ├── api-health-response.types.ts
│       │   ├── auth-session-result.types.ts
│       │   ├── backend-safe-user-view.types.ts
│       │   ├── change-password-input.types.ts
│       │   ├── register-result.types.ts
│       │   ├── token-storage-adapter.types.ts
│       │   └── index.ts
│       ├── interceptors/
│       │   ├── is-public-auth-path.ts
│       │   ├── create-auth-request-interceptor.ts
│       │   ├── create-auth-response-interceptor.ts
│       │   └── index.ts
│       ├── auth/                            # One API function per *.api.ts file
│       │   ├── register.api.ts
│       │   ├── verify-email.api.ts
│       │   ├── resend-verification.api.ts
│       │   ├── login.api.ts
│       │   ├── get-me.api.ts
│       │   ├── logout.api.ts
│       │   ├── forgot-password.api.ts
│       │   ├── reset-password.api.ts
│       │   ├── update-profile.api.ts
│       │   ├── change-password.api.ts
│       │   ├── export-data.api.ts
│       │   ├── delete-account.api.ts
│       │   └── index.ts
│       ├── health/
│       │   ├── check-api-health.api.ts
│       │   └── index.ts
│       ├── helpers/
│       │   ├── map-api-error.helper.ts      # AxiosError -> ServiceError
│       │   ├── map-backend-user.helper.ts   # BackendSafeUserView -> User
│       │   └── index.ts
│       ├── create-api-client.ts             # Axios factory
│       └── index.ts
├── services/
│   └── http/
│       ├── create-http-auth-services.ts     # Shared Web + Mobile AuthService implementation
│       ├── http-auth-services-options.types.ts
│       └── index.ts
└── query/
    ├── query-client.ts                      # createHomeKeepQueryClient
    ├── query-keys.ts                        # authKeys
    ├── auth/                                # One TanStack hook per file
    │   ├── use-register-mutation.ts
    │   ├── use-verify-email-mutation.ts
    │   ├── use-resend-verification-mutation.ts
    │   ├── use-login-mutation.ts
    │   ├── use-me-query.ts
    │   ├── use-logout-mutation.ts
    │   ├── use-forgot-password-mutation.ts
    │   ├── use-reset-password-mutation.ts
    │   ├── use-update-profile-mutation.ts
    │   ├── use-change-password-mutation.ts
    │   ├── use-export-data-query.ts
    │   ├── use-delete-account-mutation.ts
    │   └── index.ts
    └── index.ts
```

---

## Rules

1. **One primary export per file**:
   - Each endpoint function lives in its own `<action>.api.ts` file.
   - Each TanStack Query hook lives in its own `use-<action>-mutation.ts` or `use-<resource>-query.ts` file.
   - All shared DTO/result/option interfaces live in `http/types/*.types.ts` (never mixed into `.api.ts` or `.ts` implementation files).
2. **No circular imports**:
   - `api/http/` never imports `query/`.
   - `query/` imports `api/http/` and `state/` (`useAuthStore` session snapshot).
3. **Platform-specific adapters stay in `apps/*`, shared auth wiring stays in `packages/shared`**:
   - **Shared** (`packages/shared/src/services/http/`): `createHttpAuthServices` provides one unified `AuthService` implementation for both Web and Mobile.
   - **Web** (`apps/web/src/core/`): Passes `webTokenStorage` (`localStorage`), `apiClient` (`http://localhost:4000`), and `queryClient` into `createHttpAuthServices` (wrapped in `App.web.tsx` via `QueryClientProvider`).
   - **Mobile** (`apps/mobile/src/core/`): Passes `mobileTokenStorage` (`react-native-keychain`), `apiClient` (LAN IP for physical device / `localhost` on iOS), and `queryClient` into `createHttpAuthServices` (wrapped in `AppProviders.tsx` via `QueryClientProvider`).
4. **Single-flight `401` refresh**:
   - `createAuthResponseInterceptor` shares one in-flight `POST /api/v1/auth/refresh` promise across concurrent `401` responses, rotates stored tokens, and retries each queued request once (`_retry` guard). If refresh fails, it clears tokens and invokes `onSessionExpired`.
5. **Adding a new domain**:
   - Add `<domain>-endpoints.ts` in `api/constants/`.
   - Add types in `api/http/types/*.types.ts`.
   - Add one-function-per-file operations in `api/http/<domain>/*.api.ts`.
   - Add query keys in `query/query-keys.ts` and hooks in `query/<domain>/`.
   - Wire into `apps/*/src/core/services/services.ts` (preserving `MODE === 'test'` mock isolation where needed).
