# State management

Practical rules for HomeKeep. Layers are in [architecture.md](./architecture.md).

HTTP API integration uses a **hybrid cache**: **Zustand** is the **UI read model** for workspace data; **TanStack Query** handles **auth `me`**, **session bootstrap deduplication** (`workspaceKeys.hydrated`), **mutation invalidation**, and **optional paginated list hooks** (`usePurchasesPageQuery`, etc.). See [api-structure.md](./api-structure.md).

**Rule:** The UI must not maintain a second copy of the same server entity outside these two layers. **`HomeKeepServices` (HTTP)** is the only write path from features.

## Two kinds of state

| Kind | What it is | Where it lives |
| --- | --- | --- |
| **Workspace / domain data** | Appliances, purchases, repairs, decoder catalogue, etc. | Zustand `useHomeKeepDataStore` — updated by **`HomeKeepServices`** (mock or HTTP) and **`hydrateHttpWorkspace`** on session open |
| **Session** | Current user, bootstrapped flag | Zustand `useAuthStore` snapshot, updated by auth service; `authKeys.me()` in React Query |
| **UI / app chrome** | Theme, toasts, ephemeral UI | `useAppStateStore` or local `useState` |
| **Screen-local** | Form fields, modal open, tab index | `useState` in hooks |

**Rule:** UI and feature hooks **must not** call store **mutators** (`addAppliance`, `signIn`, `archivePurchase`, …). Call **`services.<domain>.*`** on **web and mobile**.

Reads use **selectors**:

```ts
// good
const appliances = useHomeKeepDataStore((s) => s.appliances);

// bad in new code
const { appliances, addAppliance } = useHomeKeepDataStore();
```

Use **two selector calls** instead of one object selector when you need multiple slices—avoids extra re-renders:

```ts
const appliances = useHomeKeepDataStore((s) => s.appliances);
const purchases = useHomeKeepDataStore((s) => s.purchases);
```

## HTTP session lifecycle

```text
restoreSession / signIn / verifyEmail
  → token storage + authKeys.me + useAuthStore.setSession
  → onSessionReady → hydrateHttpWorkspace (parallel list APIs → Zustand)
signOut / deleteAccount / failed refresh
  → queryClient.clear + clearWorkspaceSnapshot + useAuthStore.clearSession
```

- **Hydration** applies to Zustand only if the signed-in user id still matches when the request completes (avoids races with sign-out).
- **Mutations** (`createHttp*Services`) patch Zustand optimistically from API responses and **invalidate** related React Query keys for future paginated UIs—not for current screens, which read Zustand.
- **Page query hooks** in `packages/shared/src/query/*` are ready for list screens that load from the network directly; until adopted, duplicating list logic in features is unnecessary.

## Dependency flow

```text
apps/web, apps/mobile
    → packages/features (hooks + screens)
        → HomeKeepServices (per-app instance: HTTP + mock fallbacks)
        → packages/shared (stores, query, schemas, utils)
        → packages/ui (presentational)
```

- **`@homekeep/ui`:** presentational only. No `services`, no Zustand. Theme comes from `PaletteProvider` (wired in each app’s `ConnectedPaletteProvider`).
- **`packages/features`:** may call `services` and store selectors; must not import another feature domain.
- **`packages/shared/services`:** owns mock and HTTP implementations; mutates stores internally.

## Platform services wiring

| Platform | Module | Persistence |
| --- | --- | --- |
| Web | `apps/web/src/core/services` | `localStorage` tokens + browser file store; full mock when `MODE === 'test'` |
| Mobile | `apps/mobile/src/core/services` | Keychain tokens + MMKV for mock leftovers; HTTP domains override mock |

Both compose `createMockServices` and override domain services with `createHttp*` factories where the API exists.

**Bootstrap**

- Web: `useSessionBootstrap` + `storage` event listener.
- Mobile: `useSessionBootstrap` on launch; wait for `isBootstrapped` before showing main navigation.

## Auth (no dual paths)

- **Do:** `services.auth.signIn`, `signUp`, `restoreSession`, `signOut`, etc.
- **Do not:** `useAuthStore.getState().signIn` from screens (mock-only helpers remain on the store for tests).
- **Do not:** use `packages/shared/query/auth/use-login-mutation` etc. from apps without also wiring `onSessionReady` / hydrate—the apps use **`services.auth`** as the single path.

## When to use `useState` vs Zustand

| Use `useState` | Use Zustand (`useAppStateStore` or domain store **read**) |
| --- | --- |
| Single screen form fields | Theme / global storage error |
| One-off modal open state | Workspace data **read** via selectors |
| Draft until submit | Session snapshot |

Do **not** add a new global store for data that `services` already owns unless **multiple unrelated trees** must share UI-only state (filters, selection).

## Forms and edits

- While the user edits, the **draft is client state** (`useState` or react-hook-form later)—not live writes to the workspace store on each keystroke.
- On submit: `services.*` mutation; store updates inside the service layer.
- On failure: keep the draft; show error from `useServiceAction` / service result.

## Mock vs HTTP

| Concern | Mock (`createMockServices`) | HTTP (`createHttp*Services`) |
| --- | --- | --- |
| Workspace load | `WorkspaceStorage.open` | `hydrateHttpWorkspace` |
| Workspace clear on sign-out | `workspaces.close` → `clearWorkspaceSnapshot` | `clearLocalSession` → `clearWorkspaceSnapshot` |
| Demos | `signInDemo` on mock auth | Not available on HTTP auth override |

## PR checklist (state)

- [ ] No new UI calls to `useHomeKeepDataStore` mutators.
- [ ] No new UI calls to `useAuthStore` sign-in/sign-up mutators.
- [ ] New reads use selectors, not whole-store subscribe.
- [ ] Mutations go through `services` on **both** platforms.
- [ ] `@homekeep/ui` components still props-only.
- [ ] HTTP mutations update Zustand and invalidate query keys where list hooks exist.