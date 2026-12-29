import { test, expect } from "@playwright/test";

const api = "https://mlhrqncfzndceohgudiv.supabase.co";

test("Google is offered for sign-in and signup, with a usable fallback when disabled", async ({
  page,
}) => {
  await page.route(`${api}/auth/v1/settings`, (route) =>
    route.fulfill({ json: { external: { google: false } } }),
  );
  await page.goto("/");
  await page
    .getByRole("button", { name: "Continue with Google", exact: true })
    .click();
  await expect(
    page.getByText(
      "Google sign-in is currently unavailable. You can still use email or continue on this device.",
      { exact: true },
    ),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Sign in", exact: true }),
  ).toBeEnabled();
  await page
    .getByRole("button", { name: "Create an account", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Continue with Google", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Back to sign in", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Forgot password?", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Continue with Google", exact: true }),
  ).toBeHidden();
});

test("Google OAuth uses PKCE, exchanges the callback and opens the private workspace", async ({
  page,
  baseURL,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  let authorizationRequested = false;
  let codeExchanged = false;
  const user = {
    id: "00000000-0000-4000-8000-000000000077",
    email: "google-test@example.com",
    aud: "authenticated",
    role: "authenticated",
    app_metadata: { provider: "google", providers: ["google"] },
    user_metadata: { full_name: "Google Test", email_verified: true },
    created_at: new Date().toISOString(),
  };
  await page.route(`${api}/**`, async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.pathname === "/auth/v1/settings")
      return route.fulfill({ json: { external: { google: true } } });
    if (url.pathname === "/auth/v1/authorize") {
      expect(url.searchParams.get("provider")).toBe("google");
      expect(url.searchParams.get("redirect_to")).toBe(`${baseURL}/settings`);
      expect(url.searchParams.get("code_challenge")).toBeTruthy();
      expect(url.searchParams.get("code_challenge_method")?.toLowerCase()).toBe(
        "s256",
      );
      authorizationRequested = true;
      return route.fulfill({
        status: 302,
        headers: { location: `${baseURL}/settings?code=oauth-test-code` },
      });
    }
    if (url.pathname === "/auth/v1/token") {
      expect(url.searchParams.get("grant_type")).toBe("pkce");
      const body = request.postDataJSON();
      expect(body.auth_code).toBe("oauth-test-code");
      expect(body.code_verifier).toBeTruthy();
      codeExchanged = true;
      return route.fulfill({
        json: {
          access_token: "test-google-access-token",
          refresh_token: "test-google-refresh-token",
          expires_in: 3600,
          token_type: "bearer",
          user,
        },
      });
    }
    if (url.pathname === "/auth/v1/user") return route.fulfill({ json: user });
    if (url.pathname.endsWith("read_workspace"))
      return route.fulfill({ json: { revision: 0, data: null } });
    if (url.pathname.endsWith("save_workspace"))
      return route.fulfill({ json: 1 });
    return route.fulfill({ json: {} });
  });
  await page.goto("/");
  await page
    .getByRole("button", { name: "Continue with Google", exact: true })
    .click();
  await page.getByRole("button", { name: "Workspace profile" }).click();
  await expect(
    page.getByRole("button", { name: "Sign out", exact: true }),
  ).toBeVisible();
  await expect(page.getByText(user.email, { exact: true })).toBeVisible();
  expect(authorizationRequested).toBe(true);
  expect(codeExchanged).toBe(true);
  expect(errors).toEqual([]);
});

test("a declined OAuth callback gives a retryable message without keeping error details in the URL", async ({
  page,
}) => {
  await page.goto(
    "/settings?error=access_denied&error_description=test-provider-detail",
  );
  await expect(
    page.getByText(
      "Google sign-in was not completed. Please try again or use email.",
      { exact: true },
    ),
  ).toBeVisible();
  expect(new URL(page.url()).searchParams.has("error")).toBe(false);
  await expect(
    page.getByRole("button", { name: "Continue with Google", exact: true }),
  ).toBeEnabled();
});
