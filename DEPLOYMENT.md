# Deploy INO to GitHub and Vercel

## Automatic attendance and Philippine holidays

Apply the three `20261227000*` Supabase migrations, in filename order, after the existing migrations. They add account-owned schedules, national holidays, holiday decisions, and the `ino-automatic-attendance` cron job. The job runs every minute and uses Asia/Manila, independently of browser tabs and login sessions. Confirm it is active in Supabase → Integrations → Cron and inspect its run history. The Settings form checks readiness and does not enable background attendance without an active job. If `pg_cron` is unavailable, enable it on Supabase and re-run the cron migration; catch-up on workspace sync still works for saved schedules.

Users choose weekdays and same-day time-in/time-out in Settings → Automatic attendance. Enabling starts at the next scheduled time-in; no earlier hours are invented. Active shifts keep their original time-out if a schedule is edited or disabled. Manual records take priority; completed, edited, and deleted scheduled entries are not regenerated. Generated rows say “Scheduled.” Unpaid breaks and absences can be corrected through the existing attendance editor. Server changes increment the workspace revision, so simultaneous offline/manual edits use the existing conflict resolver rather than overwriting records.

The calendar and holiday seed cover officially announced national dates in 2026–2027 (Proclamations 1006, 1427, 1189, 1264). The 2027 Eid dates are intentionally pending. Newly proclaimed dates, local holidays, and future years require an administrator-maintained calendar update; this is not a live government feed. Update `ph_holidays` (and `ph_holiday_years` for new years) using a new migration, and update the bundled `assets/ph-holidays.json` for offline calendars. Automatic attendance pauses in unsupported years. Signed-in clients refresh the server calendar every minute and on foregrounding.

An in-app notification asks about scheduled non-working holidays within seven days; upcoming decisions are also editable in Settings. With no response, the holiday stays paused. “Keep my schedule” records the planned shift, even if chosen after time-in, until that day's time-out. “Pause this day” closes a running automatic shift at the decision time, preserving already recorded hours. Decisions after time-out require manual attendance correction. Special working days follow the normal schedule. Notifications appear inside INO when opened; OS push notifications while the app is closed are not configured.

Verification: `npm test` includes PostgreSQL tests for background execution/catch-up, revision conflicts, user isolation, holiday defaults, corrections, and idempotency. PGlite cannot execute pg_cron itself; verify cron activation and execution on the hosted database after applying the migrations.

## Repository

Repository: https://github.com/isaacverzosa369-commits/INO (public, as created by the owner). Live site: https://ino-beta.vercel.app. Web workspace: https://ino-beta.vercel.app/web. Vercel project: wiv2/ino, connected to the GitHub main branch. The Git root is this application folder; Vercel Root Directory should be left as the repository root (.).

## Vercel settings

The web expense replay opens in 3D using MapLibre and OpenFreeMap vector tiles. `postinstall` and `prebuild:web` generate the matching MapLibre worker in `public/maplibre-worker.js`; Expo serves this file in development and copies it into web exports. Keep that same-origin worker available, along with the scoped OpenFreeMap CSP entries in `vercel.json`. 3D requires WebGL and internet access; the replay provides a 2D switch and falls back to 2D when WebGL cannot initialize. The Manila demo uses fictional purchases. Saved expense locations replace it for days with mapped expenses.

Framework preset: Other. Install: npm ci. Build: npm run build:web. Output: dist. Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY from the local public configuration as Vercel environment variables before building. No Google Client Secret or Supabase service-role key belongs in frontend environment variables.

Use a Vercel preview first, then verify /, /web, /web/settings, /settings and /auth/callback. The project includes SPA rewrites and security headers.

## Authentication after deployment

In Supabase Auth URL Configuration, set the production Site URL to the assigned HTTPS domain. Add the exact https://ino-beta.vercel.app/settings callback and keep ino://settings for native builds. In Google OAuth settings, add the deployed origin under Authorized JavaScript origins. The Google-to-Supabase callback remains https://mlhrqncfzndceohgudiv.supabase.co/auth/v1/callback. Enable Google in Supabase using the OAuth Client ID and Secret, stored only there.

Changing EXPO_PUBLIC variables requires a new web build. Existing localhost records stay in that browser origin; export a backup if transferring to the deployed site.

## Verified live deployment

The homepage, /web, /web/settings, /settings and /auth/callback returned successfully. Production security headers were present. Requests for .env.local, credentials.json, .git/config and src/cloud.ts returned 404. Live browser checks passed for the homepage, mobile local workspace, time tracking and leaving local mode. Google provider remains disabled pending dashboard configuration. Remaining security findings are documented in SECURITY.md.

### Expense locations
Apply 202612270004_expense_locations.sql after the attendance migrations before enabling account sync for pinned transactions. The client uses save_workspace_with_pins when pins exist to avoid silently losing coordinates on older servers. Web location capture requires HTTPS or localhost and user permission. Pins are included in workspace backups. Tile providers receive map area requests. Real replays show saved stops only.
