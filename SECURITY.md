# INO security review — 23 December 2026

This is a targeted defensive code, build and configuration review. It is not a guarantee against compromise or an independent penetration test. The website is deployed at https://ino-beta.vercel.app. The unresolved findings below still apply.

## Verified protections

- Live Supabase metadata shows RLS enabled on all seven application tables. Authenticated SELECT policies require the record user_id to match auth.uid(). Anonymous users have no SELECT/INSERT/UPDATE/DELETE privileges on these tables and cannot execute read_workspace or save_workspace.
- Saves use an authenticated, owner-scoped RPC with an empty search_path. The SECURITY DEFINER warning is intentional and still requires review whenever that function changes; direct writes must not be opened to silence it. Database regression tests exercise account isolation, invalid payload rejection and revision handling.
- Google uses PKCE. Email/password and OAuth credentials are handled by Supabase. Native session tokens use SecureStore. Browser sessions and cached records remain sensitive to XSS and access to an unlocked device; account caches are not encrypted by this application.
- The client contains only a public Supabase URL and publishable key. These are intentionally visible in a frontend; the database authorization rules protect records. Google OAuth secrets, Supabase service-role keys, database credentials and administrative tokens must remain server-side.
- Git/Vercel exclusions keep local environment files, signing credentials, generated native builds and private tooling state out of publication.
- The release build now checks known credential patterns in current source, reachable Git history and exported web assets, without printing matched values. It also rejects private credential filenames included in publication. The current scan found no matches. Pattern scanning has false negatives and is not an exhaustive leak guarantee.
- Public environment variables are restricted to the two expected Supabase public values and optional mobile store links. Tests verify rejection of unknown public variables, secret keys and unsafe backend URLs without echoing credential values.
- Vercel config includes restrictive CSP, anti-framing, nosniff, referrer and permission headers, HTTPS HSTS, and no-store directives for workspace/auth routes. Actual deployed headers must be checked after hosting.
- Report HTML escapes user text. CSV exports neutralize formula prefixes. Backup imports validate records and have input-size checks. No changes in this review remove records or weaken authentication.

## Unresolved launch findings

1. npm audit still reports 19 affected package entries: 14 high and 5 moderate, zero critical. Compatible updates were applied and Expo dependencies aligned, but these advisories remain. Some entries are propagated parent dependencies. Tooling plist/minimatch and SVG selector/parser chains are involved; absence of arbitrary SVG/plist import does not establish complete non-reachability. Do not use npm audit fix --force blindly: its suggested Expo downgrade is incompatible with this app. Review patched upstream releases before public launch. Local report: artifacts/security-audit-current.json (not committed).
2. The live Supabase advisor reports leaked-password protection disabled. Enable it if supported by the project plan. Server-side password rules, rate limits, CAPTCHA and trusted SMTP need dashboard configuration and end-to-end verification; the connected tools do not expose those settings for modification. CAPTCHA must be integrated in the client before enabling its server requirement.
3. Set exact production callback URLs after obtaining the Vercel domain. Avoid broad production redirect wildcards. Google provider activation and live consent/callback tests are still external configuration steps.
4. Enable MFA for GitHub, Vercel, Google Cloud and Supabase administrator accounts. Maintain tested backups and limit project access. A private repository does not conceal code or public configuration shipped to browsers.
5. After deployment, verify HTTPS and actual response headers, real-account sign-in/sign-out and account isolation, email confirmation/recovery, and the installed Android build. Local and mocked tests do not establish those production outcomes.

## Validation

The release regression suite contains 11 tests, including database ownership checks and public-configuration rejection tests. Run npm test, npm run typecheck, npm run build:web and npm run check:secrets before publishing. Re-scan after every secret/configuration change; rotate any real credential found in history before sharing that repository.

References: [Supabase password protection](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection), [database definer advisory](https://supabase.com/docs/guides/database/database-linter?lint=0029_authenticated_security_definer_function_executable), [npm audit](https://docs.npmjs.com/cli/v11/commands/npm-audit/).

## Hosted verification

Verified the deployed homepage and direct workspace/auth routes, production response headers, private-file 404 responses, and live local-mode time tracking and exit. No real accounts or records were created in the cloud during these checks. Real-account OAuth and email delivery still require completion of provider/domain settings and end-to-end testing.
