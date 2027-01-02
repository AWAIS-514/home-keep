# HomeKeep engineering docs

Guidelines for structure, naming, and state. Read these before adding features or refactoring.

| Doc | Purpose |
| --- | --- |
| [architecture.md](./architecture.md) | Monorepo layers, import rules, SEO, services boundary |
| [folder-structure.md](./folder-structure.md) | Where files go (apps vs packages) |
| [naming-conventions.md](./naming-conventions.md) | File names, one export per file, barrels |
| [state-management.md](./state-management.md) | Services, Zustand, selectors (HomeKeep model) |
| [api-structure.md](./api-structure.md) | HTTP client, one-file-per-endpoint, TanStack Query |
| [feature-migration.md](./feature-migration.md) | Domain migration backlog |
| [AGENTS.md](./AGENTS.md) | Instructions for coding agents |

**Legacy code** under `apps/*/src/features` may not follow every rule yet. **New and migrated code must.**

## Lint

```bash
npm run lint -w @homekeep/web
npm run lint -w HomeKeep
```

Web lint uses the shared `eslint.config.mjs` at the repo root. Mobile lint uses `apps/mobile/.eslintrc.js`. `npm run lint` at the repo root runs both.

## Ideas adopted from reference monorepos (e.g. Navitas)

| Practice | HomeKeep adaptation |
| --- | --- |
| Thin apps, fat libraries | `packages/features` + `shared`; apps wire routes only |
| Fixed role folders + component folders | `ui` + target layout under `features/<domain>` |
| One primary export per file | [naming-conventions.md](./naming-conventions.md) |
| `index.ts` as public API | All `packages/*` barrels |
| Feature libs don’t import each other | Enforced by layout; ESLint on mobile for web imports |
| UI layer props-only | `@homekeep/ui` |
| Central data boundary | `HomeKeepServices` + Zustand UI cache; TanStack Query for auth/hydrate/invalidation ([state-management.md](./state-management.md)) |
| Colocated `*.spec` tests | Target for new tests; shared/web harness tests stay for now |
| Selectors / avoid duplicate server state | Zustand selectors; no API data copied into extra stores |

**Not copied:** Nx, Expo, Tamagui, Orval—HomeKeep stays RN CLI + SSR web with a deliberate services + Zustand + Query hybrid.
