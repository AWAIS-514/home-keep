# HomeKeep architecture

TypeScript monorepo: **npm workspaces**, **RN CLI** mobile, **Vite + Express SSR** web.

**Engineering standards:** [docs/README.md](./README.md) (folder structure, naming, state management).

## Layers

```text
apps/web, apps/mobile     → routing, layout, platform glue (thin)
packages/features         → domain screens & view-models (shared)
packages/navigation       → route IDs, path parsers, web ↔ mobile map (no React)
packages/shared           → schemas, Zustand, services, utils
packages/ui               → presentational primitives
```

**Import rules**

- Apps may import `@homekeep/shared`, `@homekeep/ui`, `@homekeep/navigation`, `@homekeep/features`.
- Packages must **not** import from `apps/*`.
- `packages/features` may import `shared`, `ui`, `navigation` only.

## Data & services (both platforms)

- UI and feature hooks **mutate data only through `HomeKeepServices`** (HTTP implementations in production; full mock in web tests).
- **`useAuthStore` / `useHomeKeepDataStore` mutators are not called from UI** in new or migrated code (web or mobile).
- `useAuthStore` holds the **session snapshot** (`user`, `isAuthenticated`, `isBootstrapped`) updated by the auth service.
- Reads use **selectors**: `useHomeKeepDataStore((s) => s.appliances)` — avoid bare `useHomeKeepDataStore()` in new code.

| Platform | Services wiring |
|----------|-----------------|
| Web | `apps/web/src/core/services` — `browserStorage`, `passwordHasher`, `browserFileStore` |
| Mobile | `apps/mobile/src/core/services` — `mmkvSessionStorage`, `passwordHasher`, `nativeFileStore` |

Mobile runs `services.auth.restoreSession()` on launch (`useSessionBootstrap`) before showing navigation.

## SEO zones (web)

| Zone | Routes | Rendering |
|------|--------|-------------|
| Public | `/`, `/decoder`, … | SSR HTML + `seoMeta` head tags, sitemap, robots |
| Private | `/appliances`, `/settings`, … | SSR shell; client-heavy UI after hydrate |

Paths and parsers live in `@homekeep/navigation` (formerly `apps/web/src/routes.config.ts`). **Do not change URLs** without a migration plan.

## Production web & SEO (decision required)

| Option | Description |
|--------|-------------|
| **A — Node SSR** | Run the Express SSR server in production (keeps current SEO strategy). **Recommended** if decoder SEO matters. |
| **B — Static host** | Root / `apps/web` `vercel.json` serves `dist/client` SPA only — **`seoMeta.ts` does not run** unless prerender/edge SSR is added. |
| **C — Hybrid** | Prerender or SSR **public** routes only; static or CSR for the logged-in app. |

Dev: `npm run dev:web` (Express + Vite SSR).

Today’s Vercel config points at **static client output** (option B). Treat that as a known gap until the team picks A or C.

## How to add a feature

1. Create `packages/features/<domain>/` (hooks + UI; `.web.tsx` / `.native.tsx` only if needed).
2. Call `services.*` for mutations; use store **selectors** for reads.
3. Add a thin route/screen wrapper in `apps/web` and `apps/mobile`.
4. Update the route map in this doc / `docs/feature-migration.md`.

## Legacy

Domain screens live in `@homekeep/features`. `apps/web/src/features/*` and `apps/mobile/src/features/*` are thin wrappers, chrome, and platform glue. **Do not add new business logic there.**

Mobile Jest is a smoke test (`apps/mobile/__tests__/App.test.tsx`) and runs with `npm test -w HomeKeep` or `npm run test`.
