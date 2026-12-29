import { test, expect } from "@playwright/test";
test("mobile welcome adapts to phone sizes and opens email and offline modes", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/web");
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await expect(button("Continue with email")).toBeVisible();
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [430, 932],
  ]) {
    await page.setViewportSize({ width, height });
    await expect(button("Create an account")).toBeInViewport({ ratio: 0.95 });
    await page.waitForTimeout(400);
    await page.screenshot({ path: "artifacts/welcome-" + width + ".png" });
  }
  await button("Continue with email").click();
  await expect(button("Sign in")).toBeVisible();
  await button("Back to welcome").click();
  await button("Continue on this device").click();
  await button("Profile").click();
  await expect(button("Leave local workspace")).toBeInViewport();
  await button("Leave local workspace").click();
  await expect(button("Continue with email")).toBeVisible();
});

test("Profile signs out only the current device", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const user = {
    id: "00000000-0000-4000-8000-000000000077",
    email: "profile@example.com",
    user_metadata: {},
    app_metadata: {},
  };
  let scope: string | null = null;
  await page.route("https://*.supabase.co/**", (route) => {
    const url = new URL(route.request().url());
    if (url.pathname.endsWith("/token"))
      return route.fulfill({
        json: {
          access_token: "mock-profile-access",
          refresh_token: "mock-profile-refresh",
          expires_in: 3600,
          token_type: "bearer",
          user,
        },
      });
    if (url.pathname.endsWith("/logout")) scope = url.searchParams.get("scope");
    if (url.pathname.endsWith("/user")) return route.fulfill({ json: user });
    if (url.pathname.endsWith("read_workspace"))
      return route.fulfill({ json: { revision: 0, data: null } });
    return route.fulfill({ json: {} });
  });
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await page.goto("/web");
  await button("Continue with email").click();
  await page.getByLabel("Email address", { exact: true }).fill(user.email);
  await page.locator('input[type="password"]').fill("mock-password");
  await button("Sign in").click();
  await button("Profile").click({ timeout: 6000 });
  await expect(button("Sign out")).toBeInViewport();
  await button("Settings").click();
  await button("Sign in and sync").click();
  await expect(button("Sign out")).toHaveCount(0);
  await page.setViewportSize({ width: 1280, height: 900 });
  await button("Workspace profile").click();
  await expect(button("Sign out")).toBeInViewport();
  await button("Sign out").click();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(button("Continue with email")).toBeVisible();
  expect(scope).toBe("local");
});
