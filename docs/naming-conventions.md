# Naming conventions

How files and exports are named. Where files sit is [folder-structure.md](./folder-structure.md).

## Core principles

1. **Files describe role** (hook, types, styles, screen).
2. **Exports describe behaviour or concept** (`useAuthForm`, `AppButton`, `ApplianceInput`).
3. **One primary export per file** (see below).
4. **kebab-case file names** in `packages/ui` and **new** `packages/features` code.
5. **The role word appears once** (on the folder or suffix, not again on the export).
6. **Every text file ends with a newline** (POSIX EOF). No file should end on the last character of the last line.

## One export per file

Each implementation file exports **exactly one** primary symbol:

| File kind | Primary export |
| --- | --- |
| Component | One `function` / `const` component |
| Hook | One `use…` function |
| Types | One main `type` or `interface` per file (small related types in the same file only if always imported together) |
| Styles factory | One `createXStyles` or style object export |
| Helper | One pure function |

**Exceptions**

- `index.ts` — re-exports only, **no logic**.
- Storybook meta (if added later) — default export allowed for stories only.
- Rare re-export shims during migration (mark `// legacy barrel` and remove later).

**Avoid**

- Default exports (except Storybook meta).
- `helpers.ts`, `utils.ts`, `types.ts` with no concept name — use `format-date.helper.ts`, `appliance.types.ts`, etc.
- Multiple unrelated exports in one file.

## File naming

### `packages/ui` and new feature code (preferred)

```text
app-button.tsx
app-button.types.ts
app-button.styles.ts
use-auth-form.ts
format-money.helper.ts        # if in helpers/
```

### Legacy `apps/*/features` (until migrated)

PascalCase screen files (`ApplianceVaultScreen.tsx`) still exist. **When you migrate or substantially edit a file, rename to kebab-case** in `packages/features` (e.g. `appliance-vault-screen.tsx` exporting `ApplianceVaultScreen`).

## Export naming

| Kind | Export | File example |
| --- | --- | --- |
| Component | PascalCase `ApplianceTable` | `appliance-table.tsx` |
| Hook | camelCase `useAuthForm` | `use-auth-form.ts` |
| Props | `ComponentNameProps` | `appliance-table.types.ts` |
| Zod-inferred type | PascalCase | in `packages/shared` schemas |
| Store (internal) | `useHomeKeepDataStore` | `useHomeKeepDataStore.ts` |
| Service bundle | `createMockServices`, type `HomeKeepServices` | `services.types.ts` |

**No default exports** on components, hooks, or utils.

**Do not suffix exports with role words:**

```ts
// bad
export function useAuthFormHook() {}
export function formatMoneyHelper() {}

// good
export function useAuthForm() {}
export function formatMoney() {}
```

## Helpers

- Live under `helpers/` when more than one caller exists in the same domain/package.
- File: `<verb>-<concept>.helper.ts`
- Export: camelCase verb phrase, e.g. `formatMoney`
- **Pure only** — no React, no `services`, no store. Anything that calls services is a **hook** in `hooks/`.

## Tests

- Prefer `*.spec.ts` / `*.spec.tsx` (not `.test.*`).
- Same folder as the subject.

## Barrels (`index.ts`)

```ts
export * from './use-auth-form';
export * from './auth-screen';
```

- Re-export only.
- Export types that appear in public function signatures.

## Quick reference

| File | Export |
| --- | --- |
| `app-button.tsx` | `AppButton` |
| `app-button.types.ts` | `AppButtonProps` |
| `use-auth-form.ts` | `useAuthForm` |
| `parse-web-route.helper.ts` | `parseWebRoute` (if ever moved to helpers) |
| `index.ts` | re-exports only |
