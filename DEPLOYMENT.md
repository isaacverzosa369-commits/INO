# Deploy INO to GitHub and Vercel

## Repository

Owner: isaacverzosa369-commits. Suggested repository: INO, private. The Git root is this application folder; Vercel Root Directory should be left as the repository root (.).

## Vercel settings

Framework preset: Other. Install: npm ci. Build: npm run build:web. Output: dist. Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY from the local public configuration as Vercel environment variables before building. No Google Client Secret or Supabase service-role key belongs in frontend environment variables.

Use a Vercel preview first, then verify /, /web, /web/settings, /settings and /auth/callback. The project includes SPA rewrites and security headers.

## Authentication after deployment

In Supabase Auth URL Configuration, set the production Site URL to the assigned HTTPS domain. Add the exact https://YOUR-DOMAIN/settings callback and keep ino://settings for native builds. In Google OAuth settings, add the deployed origin under Authorized JavaScript origins. The Google-to-Supabase callback remains https://mlhrqncfzndceohgudiv.supabase.co/auth/v1/callback. Enable Google in Supabase using the OAuth Client ID and Secret, stored only there.

Changing EXPO_PUBLIC variables requires a new web build. Existing localhost records stay in that browser origin; export a backup if transferring to the deployed site.
