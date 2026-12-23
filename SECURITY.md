# Security review — 23 December 2026

This is a focused code/configuration review, not a penetration-test certification or a guarantee against compromise. Public launch still has unresolved items below.

## Implemented and verified

- The browser uses a public Supabase publishable key. The API URL and this key are intentionally visible. Never supply a service-role key, secret key, database password, or personal access token to the frontend.
- All seven application tables have RLS. Reads use the authenticated user ID. Direct client writes and anonymous workspace RPC access are denied. Saves derive ownership from `auth.uid()`, never a caller-supplied owner ID.
- The second migration fixes null revision handling, rejects malformed settings/collections and fractional money, bounds collections/text, and removes unnecessary client access to the trigger function. It has been applied to the connected Supabase project. The database test applies both migrations and verifies invalid requests leave existing records unchanged.
- Production Vercel headers restrict scripts to this origin and API connections to the connected Supabase project. Inline scripts, framing, plugins, and unnecessary device permissions are blocked. Inline styles remain permitted for React Native Web. HTTPS gets HSTS; referrers are suppressed. Service-worker registration is in an external script.
- The preview server uses the same headers and handles malformed URL encodings without crashing. Browser tests check headers and inline-script blocking.
- The release build validates the public URL/key before bundling. `.env.local` is ignored by Git. A targeted scan of application source, scripts, and exported JS/HTML found no service-role JWTs, secret-key values, private keys, access tokens, or password-bearing database URLs. This pattern scan is not a complete secret-detection service or a Git-history audit.
- Validation passed: typecheck, web export, formatting, all eight unit/database tests, and release-config checks for valid config, secret keys, extra public secret variables, and HTTP URLs. All seven browser checks reported passing, but the runner hung after completing them and was stopped during cleanup; the complete browser command did not exit successfully.
- Auth uses PKCE, email confirmation is enabled, native sessions use SecureStore, and web sessions persist in browser storage. Web sessions and offline records remain sensitive to XSS and access to an unlocked/shared device. Offline account caches are not encrypted by this application.

## Unresolved before public launch

1. Dependency audit: 19 affected package entries (14 high, 5 moderate; no critical) remain. The detailed local npm report is `artifacts/security-audit.json`. Chains include Expo tooling (`plist`, `minimatch`) and SVG selector dependencies (`css-what`, `domutils`). Counts include propagated parent advisories, not 19 independently reachable app flaws. The app does not accept arbitrary SVG/plist input, but that does not establish these packages are safe in every path. npm proposes major Expo downgrades for some entries and no fix for others; forced downgrades were not applied. Review compatible upstream patches and rerun the audit before release.
2. Configure and verify Supabase Auth password policy, leaked-password protection where available, rate limits, and CAPTCHA/bot protection. These settings could not be inspected or changed through the connected Supabase tools. CAPTCHA needs a provider/site key, frontend token integration, and a server-side provider secret; do not enable it without that integration.
3. Set the exact production Site URL and `/settings` redirect in Supabase. Avoid broad production redirect wildcards. Configure trusted SMTP and test confirmation/recovery end to end with real accounts.
4. Enable MFA for hosting, GitHub, and Supabase administrator accounts. Review project access and maintain a tested backup/recovery process.
5. After hosting, verify the actual response headers, HTTPS, per-account isolation and sync using two real accounts. The local header checks do not verify a deployment that does not yet exist. If using a different Supabase project, update the CSP connect allowlist too.
6. ESLint is not configured; automatic setup failed with network access restrictions. Typecheck and executable tests do not substitute for lint or independent security review.

Supabase's authenticated SECURITY DEFINER advisory remains for `save_workspace`: this is intentional for its atomic, owner-scoped writes and must be reviewed when the function changes. Do not remove the advisory by granting direct table writes or weakening authentication.

References: [Supabase production security](https://supabase.com/docs/guides/security/production-checklist), [public versus secret API keys](https://supabase.com/docs/guides/getting-started/api-keys), [Auth CAPTCHA](https://supabase.com/docs/guides/auth/auth-captcha), [password security](https://supabase.com/docs/guides/auth/password-security).
