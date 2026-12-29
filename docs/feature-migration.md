# Feature migration backlog

Migrate domain-by-domain into `@homekeep/features`.

| Priority | Domain                           | Web                           | Mobile                   | Notes                                           |
| -------- | -------------------------------- | ----------------------------- | ------------------------ | ----------------------------------------------- |
| Done     | **navigation**                   | `@homekeep/navigation`        | route map                | URLs unchanged                                  |
| Done     | **auth** (pilot)                 | `useAuthView` → `useAuthForm` | `useAuthFlow` → services | Mobile `core/services` required                 |
| Done     | **decoder**                      | pages in `@homekeep/features` | hook + services          | URLs/meta unchanged; web chrome injected by app |
| Done     | **appliances**                   | pages in `@homekeep/features` | hooks + services         | web chrome injected by app                      |
| Done     | **purchases**                    | pages in `@homekeep/features` | hooks + services         | web chrome injected by app; picker stays in app |
| Done     | **care**                         | pages in `@homekeep/features` | hooks + services         | web chrome injected by app; appliance pages reuse task UI |
| Done     | **documents**                    | pages in `@homekeep/features` | hooks + services         | web chrome injected; pickers stay in apps       |
| Done     | **repairs**                      | pages in `@homekeep/features` | profile uses shared helpers | web chrome injected; appliance pages reuse issue/repair UI |
| Done     | **household**                    | pages in `@homekeep/features` | hook + services          | `/household` and `/join/:code` unchanged; sharing lives here |
| Done     | **settings**                     | pages in `@homekeep/features` | hook + services          | account onboarding and verify-email included    |
| Done     | **reports / search / notifications** | pages in `@homekeep/features` | hooks + selectors     | reports read other households via `services.household.readRecords` |
| Done     | **warranties / reminders / deadlines / home** | pages in `@homekeep/features` | dashboard hook | home reuses decoder path helpers; injected widgets stay app-wrapped |
| Done     | **admin**                        | —                             | hook + services          | mobile-only; catalog and publish via `services.decoder.*` |

**Phase 1b** (mobile services + session restore) is in place for all CRUD migrations.

Legacy violations cleared for migrated domains. Mutations go through `HomeKeepServices`; reads use Zustand selectors.

## Intentionally left in apps

- Web `landing` and `not-found`: thin app-only pages with no services.
- Mobile `hub`: navigation menu only.
- Platform chrome, file pickers, token storage, and native screens stay in `apps/*`.
- Web `*WebChrome` wrappers inject app components, services, and navigation into `@homekeep/features`.

`packages/shared/__tests__` and `apps/web/__tests__` still use harness folders (colocated `*.spec` is the target for new unit tests).
