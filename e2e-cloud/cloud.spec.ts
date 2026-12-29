import { test, expect } from "@playwright/test";
test("cloud sign-in, upload, pull, and account cache isolation", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const users = [
    "00000000-0000-4000-8000-000000000001",
    "00000000-0000-4000-8000-000000000002",
  ];
  const remote = new Map<string, any>();
  let writes = 0;
  await page.route("https://ino-test.supabase.co/**", async (route) => {
    const request = route.request(),
      url = new URL(request.url());
    let result: any = {};
    const token = request.headers().authorization ?? "";
    if (url.pathname.includes("/auth/v1/token")) {
      const body = request.postDataJSON();
      const index = body.email === "alice@example.com" ? 0 : 1;
      result = {
        access_token: `token-user-${index}`,
        refresh_token: `refresh-${index}`,
        expires_in: 3600,
        expires_at: Math.floor(Date.now() / 1000) + 3600,
        token_type: "bearer",
        user: {
          id: users[index],
          email: body.email,
          aud: "authenticated",
          role: "authenticated",
          app_metadata: { provider: "email" },
          user_metadata: {},
          created_at: new Date().toISOString(),
        },
      };
    } else if (url.pathname.endsWith("read_workspace"))
      result = remote.get(token) || { revision: 0, data: null };
    else if (url.pathname.endsWith("save_workspace")) {
      const body = request.postDataJSON(),
        previous = remote.get(token) || { revision: 0, data: null };
      if (body.expected_revision !== previous.revision)
        return route.fulfill({
          status: 409,
          json: { message: "INO_CONFLICT" },
        });
      remote.set(token, {
        revision: previous.revision + 1,
        data: body.payload,
      });
      writes++;
      result = previous.revision + 1;
    } else if (url.pathname.includes("/auth/v1/logout"))
      return route.fulfill({ status: 204, body: "" });
    await route.fulfill({ status: 200, json: result });
  });
  await page.goto("/settings");
  await page
    .getByRole("textbox", { name: "Email address" })
    .fill("alice@example.com");
  await page
    .getByRole("textbox", { name: "Password", exact: true })
    .fill("test-password");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(
    page.getByText("alice@example.com", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Journal", exact: true }).click();
  await page.getByRole("button", { name: "Write an entry" }).click();
  await page
    .getByRole("textbox", { name: "Title", exact: true })
    .fill("Alice private journal");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  await page.getByRole("button", { name: "Sync now" }).click();
  await expect(page.getByText("Up to date across your devices.")).toBeVisible();
  expect(writes).toBeGreaterThan(0);
  expect(remote.get("Bearer token-user-0").data.journals[0].title).toBe(
    "Alice private journal",
  );
  const alice = remote.get("Bearer token-user-0");
  alice.data.journals[0].title = "Updated on another device";
  alice.revision++;
  await page.getByRole("button", { name: "Sync now" }).click();
  await page.getByRole("button", { name: "Journal", exact: true }).click();
  await expect(
    page.getByText("Updated on another device", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Workspace profile", exact: true }).click();
  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  await page
    .getByRole("textbox", { name: "Email address" })
    .fill("bob@example.com");
  await page
    .getByRole("textbox", { name: "Password", exact: true })
    .fill("test-password");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(
    page.getByText("bob@example.com", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Journal", exact: true }).click();
  await expect(page.getByText("0 entries", { exact: true })).toBeVisible();
  await expect(
    page.getByText("Updated on another device", { exact: true }),
  ).toHaveCount(0);
  expect(errors).toEqual([]);
});
