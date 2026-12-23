# Deploy INO to GitHub and Vercel

## Repository

Repository: https://github.com/isaacverzosa369-commits/INO (public, as created by the owner). Live site: https://ino-beta.vercel.app. Web workspace: https://ino-beta.vercel.app/web. Vercel project: wiv2/ino, connected to the GitHub main branch. The Git root is this application folder; Vercel Root Directory should be left as the repository root (.).

## Vercel settings

Framework preset: Other. Install: npm ci. Build: npm run build:web. Output: dist. Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY from the local public configuration as Vercel environment variables before building. No Google Client Secret or Supabase service-role key belongs in frontend environment variables.

Use a Vercel preview first, then verify /, /web, /web/settings, /settings and /auth/callback. The project includes SPA rewrites and security headers.

## Authentication after deployment

In Supabase Auth URL Configuration, set the production Site URL to the assigned HTTPS domain. Add the exact https://ino-beta.vercel.app/settings callback and keep ino://settings for native builds. In Google OAuth settings, add the deployed origin under Authorized JavaScript origins. The Google-to-Supabase callback remains https://mlhrqncfzndceohgudiv.supabase.co/auth/v1/callback. Enable Google in Supabase using the OAuth Client ID and Secret, stored only there.

Changing EXPO_PUBLIC variables requires a new web build. Existing localhost records stay in that browser origin; export a backup if transferring to the deployed site.

## Verified live deployment

The homepage, /web, /web/settings, /settings and /auth/callback returned successfully. Production security headers were present. Requests for .env.local, credentials.json, .git/config and src/cloud.ts returned 404. Live browser checks passed for the homepage, mobile local workspace, time tracking and leaving local mode. Google provider remains disabled pending dashboard configuration. Remaining security findings are documented in SECURITY.md.
