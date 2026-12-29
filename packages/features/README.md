# @homekeep/features

Domain screens and view-models shared by web and mobile.

## Conventions

- Hooks call **`HomeKeepServices` only** for mutations — never `useHomeKeepDataStore` mutators from UI.
- Reads use **Zustand selectors**: `useHomeKeepDataStore((s) => s.appliances)`, not bare `useHomeKeepDataStore()`.
- Default UI in `*.tsx` (RN + RN Web). Add `*.web.tsx` / `*.native.tsx` only when layout or controls truly differ.
- Apps (`apps/web`, `apps/mobile`) only wire navigation, platform storage, and SSR — no business logic.
