import { test, expect } from "@playwright/test";
import { initialData } from "../src/domain";

test("local calendar marks Philippine holidays and explains signed-in scheduling", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date("2026-12-26T05:00:00Z"));
  await page.goto("/web");
  await page.getByRole("button", { name: /Open a local workspace/ }).click();
  await page.getByRole("button", { name: "Calendar", exact: true }).click();
  await page.getByRole("button", { name: /2026-12-30, Rizal Day/ }).click();
  await expect(
    page.getByText("Philippine non-working holiday", { exact: false }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Attendance", exact: true }).click();
  await page
    .getByRole("button", { name: "Set a schedule", exact: true })
    .click();
  await expect(
    page.getByText(
      "Sign in and sync your account to use automatic attendance.",
      { exact: true },
    ),
  ).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  // Wait for the workspace to replace the desktop sidebar after resize.
  await expect(page.getByRole("button", { name: "Profile" })).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    )
    .toBe(true);
});

test("signed-in user saves a weekly schedule and answers the holiday notification", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date("2026-12-26T05:00:00Z"));
  let installed = false;
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const user = {
    id: "00000000-0000-4000-8000-000000000001",
    email: "schedule@example.com",
    aud: "authenticated",
    role: "authenticated",
    app_metadata: { provider: "email" },
    user_metadata: {},
    created_at: "2026-12-26T00:00:00Z",
  };
  let remote: any = { revision: 0, data: null };
  const status: any = {
    schedule: null,
    backgroundReady: true,
    years: [2026, 2027],
    choices: {},
    holidays: [
      {
        holiday_date: "2026-12-30",
        name: "Rizal Day",
        kind: "regular",
        source_url:
          "https://www.lawphil.net/executive/proc/proc2025/proc_1006_2025.html",
      },
    ],
  };
  const saved: any[] = [],
    decisions: any[] = [];
  await page.route("**/auth/v1/**", async (route) => {
    if (route.request().url().includes("/token"))
      await route.fulfill({
        json: {
          access_token: "token-schedule",
          refresh_token: "refresh-schedule",
          expires_in: 3600,
          expires_at:
            Math.floor(Date.parse("2026-12-26T05:00:00Z") / 1000) + 3600,
          token_type: "bearer",
          user,
        },
      });
    else await route.fulfill({ json: user });
  });
  await page.route("**/rest/v1/rpc/**", async (route) => {
    const name = new URL(route.request().url()).pathname.split("/").at(-1);
    const body = route.request().postDataJSON();
    let result: any;
    if (name === "read_workspace") result = remote;
    else if (name === "save_workspace") {
      remote = { revision: remote.revision + 1, data: body.payload };
      result = remote.revision;
    } else if (name === "attendance_schedule_status") {
      if (!installed)
        return route.fulfill({ status: 404, json: { code: "PGRST202" } });
      result = status;
    } else if (name === "save_attendance_schedule") {
      saved.push(body);
      status.schedule = {
        enabled: body.enabled_value,
        weekdays: body.days,
        timeIn: body.in_time,
        timeOut: body.out_time,
        version: 1,
      };
      result = status;
    } else if (name === "choose_attendance_holiday") {
      decisions.push(body);
      status.choices[body.day_value] = body.pause_value;
      result = status;
    } else result = {};
    await route.fulfill({ json: result });
  });
  await page.goto("/web");
  await page.getByRole("textbox", { name: "Email address" }).fill(user.email);
  await page
    .getByRole("textbox", { name: "Password", exact: true })
    .fill("test-only-password");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page.getByRole("button", { name: "Attendance", exact: true }).click();
  await page
    .getByRole("button", { name: "Set a schedule", exact: true })
    .click();
  await expect(
    page.getByText(/has not been set up on the server/),
  ).toBeVisible();
  installed = true;
  await page.getByRole("button", { name: "Retry", exact: true }).click();
  await page
    .getByRole("switch", { name: "Automatic attendance", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Save schedule", exact: true })
    .click();
  await expect(
    page.getByText("A holiday is coming up", { exact: true }),
  ).toBeVisible();
  expect(saved).toEqual([
    {
      expected_version: 0,
      enabled_value: true,
      days: [1, 2, 3, 4, 5],
      in_time: "08:00",
      out_time: "17:00",
    },
  ]);
  await page
    .getByRole("button", { name: "Keep my schedule", exact: true })
    .last()
    .click();
  await expect(
    page.getByText("A holiday is coming up", { exact: true }),
  ).toBeHidden();
  expect(decisions).toEqual([{ day_value: "2026-12-30", pause_value: false }]);
  await expect(
    page.getByText("Your schedule will continue", { exact: true }),
  ).toBeVisible();
  expect(remote.data).toMatchObject(initialData);
  expect(errors).toEqual([]);
});
