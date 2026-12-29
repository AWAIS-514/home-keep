# State management

Practical rules for HomeKeep. Layers are in [architecture.md](./architecture.md).

We do **not** use TanStack Query yet (mock `HomeKeepServices` only). When a real HTTP API lands, add a **data-access** layer in `packages/shared` (or a new `packages/data-access`)—**do not** copy server data into Zustand. This doc will gain a “server state” section then; until then, **`services` are the single write path**.

## Two kinds of state

| Kind | What it is | Where it lives |
| --- | --- | --- |
| **Workspace / domain data** | Appliances, purchases, repairs, decoder catalogue, etc. | Zustand `useHomeKeepDataStore` as a **cache updated only by `HomeKeepServices`** |
| **Session** | Current user, bootstrapped flag | Zustand `useAuthStore` as a **snapshot updated by auth service** |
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

## Dependency flow

```text
apps/web, apps/mobile
    → packages/features (hooks + screens)
        → HomeKeepServices (per-app instance: browser vs MMKV)
        → packages/shared (stores, schemas, utils)
        → packages/ui (presentational)
```

- **`@homekeep/ui`:** presentational only. No `services`, no Zustand. Theme comes from `PaletteProvider` (wired in each app’s `ConnectedPaletteProvider`).
- **`packages/features`:** may call `services` and store selectors; must not import another feature domain.
- **`packages/shared/services`:** owns mock (later API) implementation; mutates stores internally.

## Platform services wiring

| Platform | Module | Persistence |
| --- | --- | --- |
| Web | `apps/web/src/core/services` | `localStorage` + IndexedDB files |
| Mobile | `apps/mobile/src/core/services` | MMKV JSON session + in-memory mock files |

Both use the same `createMockServices(adapter, hasher, fileStore)` from `@homekeep/shared`.

**Bootstrap**

- Web: `useSessionBootstrap` + `storage` event listener.
- Mobile: `useSessionBootstrap` on launch; wait for `isBootstrapped` before showing main navigation.

## Auth (no dual paths)

- **Do:** `services.auth.signIn`, `signUp`, `restoreSession`, `signOut`, etc.
- **Do not:** `useAuthStore.getState().signIn` from screens (legacy mobile path—removed in auth pilot).
- `useAuthStore` exposes **session fields** for guards and display: `user`, `isAuthenticated`, `isBootstrapped`.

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

## Future: real API

When HTTP arrives:

1. Add factories in `packages/shared/services/http/` (or `packages/data-access`)—not inside feature folders.
2. Keep **one cache story**: either TanStack Query for server state **or** services that write the same store—**never both copies** of the same entity.
3. Deprecate `createMockServices` behind the same `HomeKeepServices` interface.

Deferred until requested: TanStack Query, Redux, MobX.

## PR checklist (state)

- [ ] No new UI calls to `useHomeKeepDataStore` mutators.
- [ ] No new UI calls to `useAuthStore` sign-in/sign-up mutators.
- [ ] New reads use selectors, not whole-store subscribe.
- [ ] Mutations go through `services` on **both** platforms.
- [ ] `@homekeep/ui` components still props-only.
