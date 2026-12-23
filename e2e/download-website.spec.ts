import { test, expect } from "@playwright/test";

test("website and mobile welcome page scroll with user input", async ({
  page,
}) => {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    await expect(page.locator(".download-site")).toBeVisible();
    await page.mouse.move(width / 2, 400);
    await page.mouse.wheel(0, 650);
    await expect
      .poll(() => page.evaluate(() => window.scrollY))
      .toBeGreaterThan(100);
    const target = width < 720 ? "#download" : "#features";
    if (width < 720)
      await page.getByRole("link", { name: "Download INO" }).click();
    else
      await page
        .getByRole("navigation", { name: "Main navigation" })
        .getByRole("link", { name: "Features", exact: true })
        .click();
    await expect
      .poll(() =>
        page
          .locator(target)
          .evaluate((el) => Math.abs(el.getBoundingClientRect().top)),
      )
      .toBeLessThan(145);
  }
  await page.setViewportSize({ width: 390, height: 600 });
  await page.goto("/web");
  await expect(
    page.getByRole("heading", { name: "Welcome back." }),
  ).toBeVisible();
  await page.mouse.move(190, 400);
  await page.mouse.wheel(0, 600);
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(100);
});

test("landing page leads to a working web workspace through the footer", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Your internship. All together." }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Clock in", exact: true }),
  ).toHaveCount(0);
  const link = page.getByRole("link", { name: "Web app" });
  await link.click();
  await expect(page).toHaveURL(/\/web$/);
  await expect(
    page.getByRole("heading", { name: "Welcome back." }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Open a local workspace" }).click();
  await expect(page.getByText("Your internship, in focus.")).toBeVisible();
  await page.getByRole("button", { name: "Attendance", exact: true }).click();
  await expect(page).toHaveURL(/\/web\/attendance$/);
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Clock in", exact: true }).first(),
  ).toBeVisible();
  expect(errors).toEqual([]);
});

test("landing page fits phone widths and renders every image", async ({
  page,
}) => {
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "Your internship. All together." }),
    ).toBeVisible();
    await expect
      .poll(() =>
        page.evaluate(() =>
          [...document.images].every((i) => i.complete && i.naturalWidth > 0),
        ),
      )
      .toBe(true);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  }
});
