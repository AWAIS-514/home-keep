# Folder structure

Where code lives in HomeKeep. Naming is in [naming-conventions.md](./naming-conventions.md). Data rules are in [state-management.md](./state-management.md).

This repo follows the same *ideas* as our reference monorepo patterns (domain libraries, thin apps, role folders)—adapted for **npm workspaces**, **RN CLI**, and **SSR web**.

## Principles

1. **Packages split by layer and domain.** `shared`, `ui`, `navigation`, and `features/<domain>`—not a flat `hooks/` or `components/` package at the root.
2. **Apps are shells.** Routing, layout, SSR server, Metro, and platform storage adapters. No business rules in app `features/` (legacy excepted until migrated).
3. **`index.ts` is the public contract.** Consumers import from package entry or documented subpaths. No deep imports past another package’s barrel.
4. **Fixed role folders inside a feature domain.** Use the table below; do not invent `utils/`, `screens/`, or `contexts/` at feature root without a doc change.
5. **One folder per component** in `@homekeep/ui` (already the pattern). Promote to `packages/features` when the UI belongs to a product domain.

## Top level

```text
home-keep/
├── apps/
│   ├── web/                 # Vite + Express SSR, thin routes & web-only chrome
│   └── mobile/              # RN CLI, thin navigation & native adapters
├── packages/
│   ├── shared/              # schemas, services, stores, utils
│   ├── ui/                  # presentational primitives (@homekeep/ui)
│   ├── navigation/          # paths, parsers, web ↔ mobile map (no React)
│   └── features/            # domain modules (@homekeep/features)
├── docs/
└── package.json             # workspaces: apps/*, packages/*
```

### Who may import whom

| From → To | `apps/*` | `features` | `navigation` | `shared` | `ui` |
| --- | --- | --- | --- | --- | --- |
| `apps/*` | — | yes | yes | yes | yes |
| `features` | **no** | same package only | yes | yes | yes |
| `navigation` | **no** | **no** | — | yes (types only) | **no** |
| `shared` | **no** | **no** | **no** | — | **no** |
| `ui` | **no** | **no** | **no** | yes (theme/tokens) | — |

- **Feature domains are leaves for product code:** `packages/features/auth` must not import `packages/features/decoder`. Shared behaviour goes to `shared` or `ui`.
- **`@homekeep/navigation` stays free of React** so the SSR server can import it.

## Inside `apps/web`

```text
apps/web/
├── server/                  # Express SSR, seoMeta — web-only, no React screens
├── src/
│   ├── core/                # platform glue: services, storage, navigation context
│   ├── components/          # web-only: sidebar, dialog, data-table
│   ├── features/            # LEGACY — thin wrappers only after migration
│   ├── routes.tsx           # wires URLs → feature screens
│   └── App.web.tsx
```

Do not add new domain logic under `src/features/`. Add it under `packages/features/<domain>` and import it here.

## Inside `apps/mobile`

```text
apps/mobile/src/
├── core/
│   ├── services/            # createMockServices + useSessionBootstrap
│   └── storage/             # MMKV, keychain, file adapters
├── navigation/              # React Navigation types + RootNavigator
├── components/              # mobile-only chrome (floating dock, bottom sheets)
├── features/                # LEGACY — thin screens after migration
└── app/                     # App, providers
```

## Inside `packages/shared`

```text
packages/shared/src/
├── api/                     # Zod schemas, mock data
├── services/                # HomeKeepServices, mock implementation
├── state/                   # Zustand stores (session + workspace snapshots)
├── utils/                   # pure domain helpers
└── theme/
```

All **mutations** that touch workspace data should live behind **`services`** (see state-management). Store files hold state shape and **internal** updaters used by services—not UI-facing `addX` from screens.

## Inside `packages/features/<domain>`

Target layout for migrated domains (auth is the pilot):

```text
packages/features/src/<domain>/
├── index.ts                 # re-exports public API of this domain
├── use-<screen>.ts          # view-model hook(s): services + selectors
├── <screen>.tsx             # shared screen/view (RN + RN Web) when possible
├── <screen>.web.tsx         # only if web layout differs materially
├── <screen>.native.tsx      # only if native differs (sheets, camera)
├── components/              # domain-only UI + web chrome
│   ├── web-chrome/          # SSR injection (see below)
│   └── <name>/
│       ├── index.ts
│       ├── <name>.tsx
│       └── <name>.types.ts
├── hooks/                   # hooks shared by multiple components in this domain
├── helpers/                 # pure helpers used in this domain (*.helper.ts)
└── types/                   # types shared across this domain (+ types/index.ts barrel)
```

### Web chrome (`components/web-chrome/`)

Web domains inject app-level UI (dialogs, tables, navigation) without importing `apps/web`. Each domain keeps chrome under `components/web-chrome/`:

```text
components/web-chrome/
├── index.ts                         # Provider, hook, public WebChrome + Navigate types
├── types/
│   ├── <domain>-navigate.types.ts   # when navigate shape is exported
│   ├── <domain>-web-chrome.types.ts
│   ├── <domain>-web-chrome-provider-props.types.ts
│   └── index.ts
├── <domain>-web-chrome-context.ts
├── <domain>-web-chrome-provider.tsx  # single component export
└── use-<domain>-web-chrome.ts        # single hook export
```

Same **one primary export per file** rule as DigiKhata `docs/feature-folder-structure.md` (screen/component = view + `use-*` + `types/`).

| Folder | Holds |
| --- | --- |
| `hooks/` | React state/effects; calls **`services`** and store **selectors** |
| `components/` | Domain UI not generic enough for `@homekeep/ui` |
| `types/` | Domain types used in more than one file |
| (root) | Screen + its primary hook when there is only one screen |

Move a file **up** only when a **second reader** outside its folder needs it (same rule as reference monorepos).

## Inside `packages/ui`

```text
packages/ui/src/components/<name>/
├── index.ts
├── <name>.tsx               # single component export
├── <name>.types.ts
├── <name>.styles.ts
```

- **No** `services`, **no** workspace/auth/app stores, **no** navigation.
- Theme: apps wrap the tree in `ConnectedPaletteProvider` (`apps/*/src/core/theme`); UI reads `usePalette()` from React context only.
- Props in; events out. Data fetching and auth live in `features` or app containers.

## Adding a new domain

1. Add `packages/features/src/<domain>/` + export from `packages/features/src/index.ts` (or subpath export).
2. Implement hook(s) using **`HomeKeepServices`** only for writes.
3. Add thin route/screen in `apps/web` and `apps/mobile`.
4. Extend [feature-migration.md](./feature-migration.md) and the route map in [architecture.md](./architecture.md).

## Review checklist

- [ ] No new business logic in `apps/*/src/features` (except thin wiring).
- [ ] No package imports from `apps/*`.
- [ ] No feature domain imports another feature domain.
- [ ] `@homekeep/ui` has no service or store imports.
- [ ] `@homekeep/navigation` has no React.
- [ ] New files use role folders and [naming conventions](./naming-conventions.md).
- [ ] Each implementation file has **one primary export** (barrels excepted).
- [ ] Spec colocated when adding tests (see below).

## Tests

**Target:** colocated `*.spec.ts` / `*.spec.tsx` next to the file under test (reference monorepo style).

**Current:** `packages/shared/__tests__` and `apps/web/__tests__` integration harnesses remain valid; new unit tests for a component or hook should be colocated when you touch that folder.
