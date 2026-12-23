# Activate Google sign-in

INO has a **Continue with Google** button on both sign-in and signup. Supabase creates or signs in the account after Google authenticates the user. The app uses PKCE and the existing private workspace/session flow; it does not collect a Google password or request Google Drive/Gmail access.

The live project's public Auth settings were checked during implementation: **Google is currently disabled**. The button reports that it is unavailable until the provider setup below is completed. Google credentials cannot be created or configured through the connected Supabase tools.

1. In [Google Auth Platform](https://console.cloud.google.com/auth/overview), select/create your Google Cloud project. Configure the app branding, audience, support email, and test users if the consent screen is in testing.
2. Create an OAuth client with application type **Web application** for the Supabase-hosted OAuth flow. Set its authorized redirect URI to exactly:

   ```text
   https://mlhrqncfzndceohgudiv.supabase.co/auth/v1/callback
   ```

   This is the Google-to-Supabase redirect, not your app's `/settings` address. If Google requests authorized JavaScript origins, use the exact app origins you deploy/test with, such as `http://localhost:8081`, `http://localhost:4173`, and your production HTTPS origin.

3. In [Supabase Auth providers](https://supabase.com/dashboard/project/mlhrqncfzndceohgudiv/auth/providers), enable **Google** and enter that client's ID and secret. **The secret belongs only in Supabase. Never add it to `.env.local`, `EXPO_PUBLIC_*`, Git, or the app bundle.** Save the provider settings.
4. In [Supabase URL configuration](https://supabase.com/dashboard/project/mlhrqncfzndceohgudiv/auth/url-configuration), set the production Site URL and allow the exact app callbacks you use:

   ```text
   http://localhost:8081/settings
   http://localhost:4173/settings
   https://YOUR-PRODUCTION-DOMAIN/settings
   ino://settings
   ```

   The test runner's `http://127.0.0.1:4174` callbacks are mocked and do not need to be added to your live project. Do not allow broad production wildcards.

5. Test both a new Google user and a returning user. Verify cancellation, sign-out, account isolation, and synchronization with real accounts. If using testing mode in Google, add authorized test users; publish/verify the consent screen as required before opening access publicly.

Web uses a same-tab redirect. Supabase JS automatically exchanges the callback code for a session using its stored PKCE verifier. Native uses `expo-web-browser` with `ino://settings` and a shared callback handler to prevent duplicate code exchanges from the browser and Linking events. Use an installed development/production native build with this scheme; the Expo Go shared app does not own it. Native bundles compile, but real-device Google sign-in requires verification after provider activation.

Automated browser checks mock the provider and cover Google button availability, disabled-provider fallback, PKCE authorize parameters, callback exchange, session entry and declined consent. They do not establish that real Google credentials work.

Reference: [Supabase Google sign-in](https://supabase.com/docs/guides/auth/social-sign-in/auth-google).


