# HomeKeep

**Home Purchase, Appliance Lifecycle & Troubleshooting Platform** — a TypeScript monorepo supporting **Web** (`react-native-web` + Vite/Express SSR), **Android**, and **iOS** (React Native CLI).

---

## Monorepo Structure

```text
HomeKeep/
├── apps/
│   ├── mobile/          # React Native CLI app (Android & iOS)
│   └── web/             # React Native Web + Vite + Express SSR app
├── docs/                # architecture.md, feature-migration.md
└── packages/
    ├── shared/          # Zod schemas, theme tokens, mock store, date/file utilities
    ├── ui/              # Shared cross-platform UI primitives (AppButton, AppCard, AppText, etc.)
    ├── navigation/      # Web paths, SEO route parsers, mobile route map
    └── features/        # Shared domain hooks (auth pilot; more domains over time)
```

See [docs/README.md](./docs/README.md) (structure, naming, state) and [docs/architecture.md](./docs/architecture.md) (layers, SEO).

---

## Features (SRS v1.0)

- **Authentication & Privacy:** Sign In, Sign Up, Forgot/Reset Password, profile & regional settings (`country`, `timeZone`, `preferredCurrency`), notification preferences (`notifInApp`, `notifEmail`), data export, and account deletion.
- **Dashboard & Overview:** Counts for appliances, active warranties, upcoming deadlines, pending repairs, upcoming care, Alerts & Reminders with test delivery, and Recent Activity feed.
- **Purchases & Receipt OCR:** Create, edit, archive, search, filter, sort, and export purchases; validate PDF/JPG/PNG receipt uploads (max 10 MB); camera/gallery capture on mobile; multi-appliance linking.
- **Appliance Vault & Profiles:** Manual and catalog appliance records (`category`, `brand`, `model`, `serialNumber`, `roomLocation`, `status`, dates, notes), `@gorhom/bottom-sheet` forms on mobile, `<Dialog>` modals on web, and unified appliance profiles.
- **Warranties & Separate Return Windows:** Standard and extended warranty tracking with auto-estimated expiry (manual override supported), claim status/reference, strictly separate retailer return deadlines, and configurable reminders.
- **Public Error Code Decoder:** Category → Brand → Model cascade search, applicability labels (`Exact Model Match`, `Model Family`, `Model-Agnostic`), safe preliminary checks, technician escalation guidance, official manual links, issue saving, and feedback reporting.
- **Troubleshooting, Repairs & Maintenance:** Issue logs, full repair status workflow (`reported` → `investigating` → `awaiting_technician` → `awaiting_parts` → `repaired` → `closed`), labour/parts costs, suggested maintenance templates, and complete/skip/reschedule actions.
- **Documents, Household, Reports & Admin:** Private files vs. public manufacturer manuals, household roles (`owner`, `admin`, `member`), product-level ownership cost reports with CSV export, global vault search, and Admin & Content Management Console with audit logs.

---

## Prerequisites

- **Node.js** `>= 22.11.0`
- **Android:** Android Studio, JDK 17+, Android SDK & `adb`
- **iOS (macOS):** Xcode & CocoaPods

---

## Getting Started

Install all workspace dependencies from the repository root:

```bash
npm install
```

### Run apps (from repo root — one command each)

```bash
npm run web          # Web dev (Vite + Express SSR). One terminal.
npm run run-ios      # iOS simulator/device (macOS). One terminal; Metro starts with the app.
npm run run-android  # Android emulator/device. One terminal; Metro starts with the app.
```

Aliases: `npm run ios` / `npm run android` = same as `run-ios` / `run-android`. Web: use **`npm run web`** (or `npm run dev:web`).

Optional: `npm run dev:mobile` — Metro only, if you prefer two terminals or the app cannot reach the bundler.

```bash
npm run web
# or: npm run dev:web
# or: npm run dev --workspace=@homekeep/web
```

Build Web for production (client + SSR):

```bash
npm run build:web
# or: npm run build --workspace=@homekeep/web
```

### Run Mobile (React Native CLI)

Start Metro bundler:

```bash
npm run dev:mobile
# or: npm run start --workspace=HomeKeep
```

Run on Android:

```bash
npm run android
# or: npm run android --workspace=HomeKeep
```

Run on iOS (macOS):

```bash
npm run ios
# or: npm run ios --workspace=HomeKeep
```

---

## Verification & Checks

Run TypeScript checks across all workspaces (`@homekeep/shared`, `@homekeep/ui`, `HomeKeep`, `@homekeep/web`):

```bash
npm run typecheck
```

Run all unit tests (shared, web, mobile):

```bash
npm run test
```

Lint web + mobile:

```bash
npm run lint
```
