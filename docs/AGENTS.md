# Agent instructions (HomeKeep)

Read before making structural or feature changes.

## Required reading (in order)

1. [docs/README.md](./README.md) — doc index and adopted practices
2. [docs/architecture.md](./architecture.md) — layers, SEO, services boundary
3. [docs/folder-structure.md](./folder-structure.md) — where files go
4. [docs/naming-conventions.md](./naming-conventions.md) — **one primary export per file**, kebab-case
5. [docs/state-management.md](./state-management.md) — **`services` only** for mutations; Zustand selectors for reads
6. [docs/feature-migration.md](./feature-migration.md) — what is migrated vs legacy

## Non-negotiables

- **RN CLI** for mobile; **no Expo** unless the user explicitly asks.
- **Two thin apps:** `apps/web` (SSR/SEO) + `apps/mobile`; do **not** merge into one app.
- **No new business logic** in `apps/*/src/features` — use `packages/features` or `packages/shared`.
- **No store mutators from UI** on web or mobile (`useHomeKeepDataStore` actions, `useAuthStore.signIn`, etc.).
- **`@homekeep/ui`:** presentational only — no services, no Zustand; apps supply `PaletteProvider`.
- **Feature domains** do not import other feature domains.
- **Packages never import** from `apps/*`.
- **Smallest correct diff**; no drive-by refactors; **no git commit** unless the user asks.
- **Every text file ends with a newline.** Do not leave a file without a final `\n`.

## Commands

```bash
npm install
npm run dev:web
npm run dev:mobile
npm run typecheck
npm run test
npm run lint
```

## When migrating a domain

1. Add `packages/features/src/<domain>/` (kebab-case file names).
2. Hooks call `services.*`; reads use store selectors.
3. Thin wrappers in both apps; update [feature-migration.md](./feature-migration.md).
4. Run `npm run typecheck` and `npm run test --workspace=@homekeep/web`.

## User decisions (surface, don’t block docs-only work)

- Production web SEO: Node SSR (A) vs static Vercel (B) vs hybrid prerender (C) — see [architecture.md](./architecture.md).

## Out of scope unless asked

Expo, Nx, TanStack Query, merging apps, full legacy feature migration in one PR.
