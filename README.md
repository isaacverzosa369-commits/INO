# INO — Internship Notebook & Organizer

A working Expo app for internship attendance, journaling, and expenses. The public website uses a white canvas, navy typography, and the supplied INO cat mascot. The app supports light and dark themes. Android, iOS, and responsive web share the same TypeScript source.

## Run

Requires Node 22+ and npm. On Windows use `npm.cmd` / `npx.cmd` if PowerShell blocks the npm scripts.

```sh
cd ino
npm install
npm run web
```

For Android/iOS, use a compatible Expo Go client, or install `expo-dev-client` and create a development build before using `npm start`. SDK 58 requires a matching client. `npm run android` requires an Android emulator; local iOS builds require macOS/Xcode. Physical-device behavior has not been validated yet.

## Implemented

- Responsive dashboard and independent phone navigation; dark/light themes and custom clock/document logo.
- A black-and-white visual system in both themes, with bold welcome typography, a clickable workspace preview and INO's gray cat companion. Tarsi and Wika inform the friendly product presentation; their mascots, screenshots, claims and artwork are not reused.
- Quiet button tap sounds, with a persistent **Settings → Appearance → Button sounds** toggle. Web audio starts only from a button activation; native playback respects silent mode and does not request microphone access. New native builds need the added `expo-audio` module.
- Timestamp-based clock-in, breaks, resume, and clock-out; timer recovery after reload or closing the app; overnight shifts; manual corrections; overlap prevention.
- Journal create/edit/delete, search, and automatically recovered drafts.
- Income and expenses in integer centavos, transaction deletion, category breakdown, monthly budget and all-time balance.
- Consolidated calendar, PDF/print reports, CSV export, JSON backup and validated restore.
- IndexedDB on web and SQLite on mobile, with isolated account caches and protection against simultaneous tab writes.
- Production web service worker: after the first successful load, the app can reload offline. HTTPS or localhost is required.
- Optional Supabase email authentication, confirmation and recovery links, private account data, automatic sync, explicit conflict resolution, and local-record import.
- Google sign-in/signup UI and PKCE flow on web and native. **The Google provider is currently disabled in Supabase**; activate it using [GOOGLE_SIGN_IN.md](GOOGLE_SIGN_IN.md). Google client secrets stay only in Supabase. Browser checks use a mocked provider; real Google sign-in still needs verification after activation.

## Cloud setup

Supabase backend for **INO** (`mlhrqncfzndceohgudiv`) is active in Singapore (`ap-southeast-1`) in **isaacverzosa369-commits's Org**. [Open the project dashboard](https://supabase.com/dashboard/project/mlhrqncfzndceohgudiv).

The prepared `202612230001_ino.sql` migration has been applied remotely. All seven tables have row-level security enabled. This checkout is connected through the git-ignored `.env.local`, using the project URL and public publishable key. The web export in `dist` has been rebuilt with that configuration. Other checkouts and hosting environments still need the public variables below.

1. Use the existing project above. Do not reapply the initial migration to that project.
2. For a separate new project, apply `supabase/migrations/202612230001_ino.sql` through Supabase's migration tooling or SQL editor. It creates normalized core tables, read policies, and two revision-checked RPCs. Direct client table writes are denied.
3. Copy `.env.example` to `.env.local` and set the project URL and **public publishable** key. Never add a service-role/secret key to the frontend. Restart Expo or rebuild the web app after changing public configuration.
4. Still required in [Supabase Auth URL configuration](https://supabase.com/dashboard/project/mlhrqncfzndceohgudiv/auth/url-configuration): configure the site URL and allowed redirects for your deployment, `http://localhost:8081/settings`, `http://localhost:4173/settings`, and the native development/production scheme (`ino://settings`). The connector does not expose Auth configuration tools, so these settings have not been changed. Email signup and email confirmation are enabled, verified through the live Auth API. Production email delivery needs your SMTP settings.
5. Create your account through INO. In Settings, use **Import local records** to copy this device's guest data into an empty account. Guest records remain separate and are never silently moved between accounts.

Cloud changes are saved locally first, then synchronized after edits, on reconnection/app focus, and about every 20 seconds. The first version synchronizes the full workspace transactionally, so it is suited to personal internship records rather than very large datasets. Every upload compares the last known server revision. Simultaneous edits on different devices preserve local records and require an explicit choice in Settings. A backup downloads before choosing a version. The database independently enforces attendance constraints and per-user ownership.

## Verification

```sh
npm run typecheck
npm test
npm run build:web
npm run test:e2e
```

Browser tests use installed Google Chrome. The database tests execute the migration in a real PostgreSQL WASM engine (PGlite) with simulated Supabase auth roles; they cover isolation, denied anonymous/direct writes, revision conflicts, invalid breaks, and attendance overlap. Connection verification passed typecheck, all eight tests, and the web build. Live public API checks confirmed Auth availability and rejected anonymous profile reads and workspace RPC calls. A real-account sign-in/sync flow and physical-device integration still require verification. Lint was attempted but could not run: ESLint is not configured, and automatic setup failed with a network access error.

Supabase's security, performance, and health checks completed with one warning: `save_workspace` is executable by authenticated users as a `SECURITY DEFINER` function. This is intentional for the atomic save API: it requires `auth.uid()`, scopes writes to that user, fixes the search path, and checks the revision. [Advisory explanation](https://supabase.com/docs/guides/database/database-linter?lint=0029_authenticated_security_definer_function_executable).

## Builds and hosting

Before public launch, read [SECURITY.md](SECURITY.md). Security hardening is applied, but dependency advisories and Auth configuration checks remain unresolved. The public Supabase API URL/publishable key are intentionally visible; secret credentials must never enter a frontend build. `npm run build:web` checks public configuration before bundling. Vercel and the local preview serve the configured security headers; restart an already-running preview process after updating them.

`npm run build:web` exports `dist` and generates website metadata and retires the legacy offline worker. `npm run preview` serves it on port 4173. Deploy the `ino` folder as the Vercel project root; `vercel.json` includes client-route rewrites. Public Supabase variables must be configured in the hosting environment before building.

`eas.json` includes APK preview and AAB production profiles. EAS setup, project linking, signing credentials, Apple/Google developer accounts, store compliance, and actual store submissions remain external steps. No APK, IPA, or store deployment has been produced. JavaScript bundles have been compiled for Android and iOS.

## Remaining work

Photo/document attachments, rich-text editing, structured accomplishment reports, Word/XLSX formats, full school-specific AM/PM DTR templates, configurable work calendars/overtime policies, recurrence/category budgets, reminders/notifications, other social providers, and in-app account deletion are not implemented yet. Google sign-in code is implemented but provider activation is pending. The app is a usable first build, not the completed production feature set in the original brief.

The SDK dependency tree currently has npm advisories (including transitive `plist`, `minimatch`, and `css-what`). Compatible updates were applied; npm's suggested forced fix would downgrade the Expo SDK and was not applied. Resolve and recheck these before a production release. User-supplied SVG or plist imports are not exposed by this app.

The separate `e2e-cloud` suite validates sign-in, uploads, cloud pulls, and account-cache isolation against intercepted mock Supabase endpoints. `dist-cloud` is a test-only bundle with mock public configuration and must never be deployed. These mock checks are separate from the live API verification above.

## INO identifiers and deployment

The app uses `ino` for its project, SQLite and IndexedDB databases, session keys,
broadcast channel, test fixtures and deep links. Native identifiers are
`app.ino.mobile`, and authentication returns to `ino://settings`.
Register that redirect in Supabase Auth before testing native sign-in. A native
build with a new identifier is a separate installation: export a backup from a
previous installation and import it into INO, or sign in to sync cloud records.

`src/legacyMigration.ts` is the compatibility boundary for older local records.
It copies saved browser records and revisions into INO once, without overwriting
existing INO entries, and imports accessible SQLite records in the same sandbox.
Old records are retained as a fallback; normal reads and writes use INO only.

Apply `202612230003_ino_brand.sql` to an existing Supabase deployment to update the
sync conflict label. Historical migration version numbers remain unchanged.
The application package is `ino`. Run `npm run rename:workspace` from the outer workspace after closing the dev server to finish the on-disk directory rename; deploy the resulting `ino` directory as the root.