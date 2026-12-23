import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addLocatorHandler(
    page.getByRole("button", { name: "Continue on this device" }),
    async (button) => {
      await button.click();
    },
  );
});

test("desktop timer, journal, expenses and persistence work", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  await expect(page.getByText("Your internship, in focus.")).toBeVisible();
  await page.screenshot({ path: "artifacts/desktop.png", fullPage: true });
  await page.getByRole("button", { name: "Clock in", exact: true }).click();
  await expect(page.getByText("Clocked in", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Start break", exact: true }).click();
  await expect(page.getByText("On a break", { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByText("On a break", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Resume", exact: true }).click();
  await page.getByRole("button", { name: "Clock out", exact: true }).click();
  await page
    .getByRole("button", { name: "New journal entry", exact: true })
    .click();
  await page
    .getByRole("textbox", { name: "Title", exact: true })
    .fill("First day learning");
  await page
    .getByRole("textbox", { name: "Notes & reflections" })
    .fill("Worked on documentation and learned the workflow.");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(
    page.getByText("First day learning", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Expenses", exact: true }).click();
  await page.getByRole("button", { name: "Add transaction" }).click();
  await page.getByRole("button", { name: "Income", exact: true }).click();
  await page.getByRole("textbox", { name: "Amount · PHP" }).fill("1000");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(
    page.getByText("₱1,000.00", { exact: true }).first(),
  ).toBeVisible();
  await page.getByRole("button", { name: "Add transaction" }).click();
  await page.getByRole("textbox", { name: "Amount · PHP" }).fill("125.50");
  await page.getByRole("textbox", { name: "Description" }).fill("Lunch");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("₱874.50", { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByText("₱874.50", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Journal", exact: true }).click();
  await expect(
    page.getByText("First day learning", { exact: true }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});
test("mobile navigation fits narrow screens and can edit settings", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.getByText("Your internship, in focus.")).toBeVisible();
  await page.screenshot({ path: "artifacts/mobile.png", fullPage: true });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
  await page.getByRole("button", { name: "More", exact: true }).click();
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  await page.getByRole("button", { name: "Edit details" }).click();
  await page.getByRole("textbox", { name: "Full name" }).fill("Test Student");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Test Student", { exact: true })).toBeVisible();
  await page.setViewportSize({ width: 320, height: 700 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
});

test("journal drafts recover after reload and manual attendance can be corrected", async ({
  page,
}) => {
  await page.goto("/journal");
  await page.getByRole("button", { name: "Write an entry" }).click();
  await page
    .getByRole("textbox", { name: "Title", exact: true })
    .fill("Draft to recover");
  await page
    .getByRole("textbox", { name: "Notes & reflections" })
    .fill("Unfinished reflection");
  await page.getByRole("button", { name: "Close editor" }).click();
  await expect(
    page.getByRole("textbox", { name: "Title", exact: true }),
  ).toBeHidden();
  await page.reload();
  await page.getByRole("button", { name: "Write an entry" }).click();
  await expect(
    page.getByRole("textbox", { name: "Title", exact: true }),
  ).toHaveValue("Draft to recover");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(
    page.getByText("Draft to recover", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Attendance", exact: true }).click();
  await page.getByRole("button", { name: "Manual entry" }).click();
  await page
    .getByRole("textbox", { name: "Date · YYYY-MM-DD" })
    .fill("2026-01-12");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("8h 0m", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Correct attendance" }).click();
  await page
    .getByRole("textbox", { name: "Clock out · 24-hour HH:MM" })
    .fill("16:00");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("7h 0m", { exact: true })).toBeVisible();
});
test("two tabs cannot create duplicate active sessions", async ({
  page,
  context,
}) => {
  await page.goto("/");
  const other = await context.newPage();
  await other.addLocatorHandler(
    other.getByRole("button", { name: "Continue on this device" }),
    async (button) => {
      await button.click();
    },
  );
  await other.goto("/");
  await expect(
    page.getByRole("button", { name: "Clock in", exact: true }),
  ).toBeVisible();
  await expect(
    other.getByRole("button", { name: "Clock in", exact: true }),
  ).toBeVisible();
  await Promise.all([
    page.getByRole("button", { name: "Clock in", exact: true }).click(),
    other.getByRole("button", { name: "Clock in", exact: true }).click(),
  ]);
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Clock out", exact: true }),
  ).toBeVisible();
  const count = await page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve) => {
      const r = indexedDB.open("ino", 1);
      r.onsuccess = () => resolve(r.result);
    });
    return await new Promise<number>((resolve) => {
      const r = db.transaction("state").objectStore("state").get("data");
      r.onsuccess = () =>
        resolve(
          JSON.parse(r.result).attendance.filter((a: any) => !a.end).length,
        );
    });
  });
  expect(count).toBe(1);
});

test("installed web app reloads offline", async ({ page, context }) => {
  await page.goto("/");
  await expect(page.getByText("Your internship, in focus.")).toBeVisible();
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller)
      await new Promise<void>((resolve) =>
        navigator.serviceWorker.addEventListener(
          "controllerchange",
          () => resolve(),
          { once: true },
        ),
      );
  });
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByText("Your internship, in focus.")).toBeVisible();
  await page.getByRole("button", { name: "Clock in", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Clock out", exact: true }),
  ).toBeVisible();
});
