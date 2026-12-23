import { test, expect } from "@playwright/test";
test("GSAP cards stack on scroll and restore normal tabs on small screens", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  const tour = page.locator(".product-tour");
  await expect(tour).toHaveAttribute("data-stacked", "true");
  const start = await tour.evaluate(
    (e) => e.getBoundingClientRect().top + scrollY - 110,
  );
  await page.evaluate(
    (y) => window.scrollTo({ top: y, behavior: "instant" }),
    start + 900,
  );
  await expect(
    page.getByRole("tab", { name: "Journal", exact: true }),
  ).toHaveAttribute("aria-selected", "true");
  await expect(
    page.getByRole("heading", {
      name: "Keep the lessons, not just the hours.",
      exact: true,
    }),
  ).toBeVisible();
  await page.waitForTimeout(600);
  await page.screenshot({ path: "artifacts/gsap-stack-desktop.png" });
  await page.getByRole("tab", { name: "Expenses", exact: true }).click();
  await expect(
    page.getByRole("tab", { name: "Expenses", exact: true }),
  ).toHaveAttribute("aria-selected", "true");
  await expect(
    page.getByRole("tabpanel", { name: "Expenses", exact: true }),
  ).toContainText("Know where it goes.");
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(tour).not.toHaveAttribute("data-stacked", "true");
  await expect(page.locator(".pin-spacer")).toHaveCount(0);
  await page.getByRole("tab", { name: "Attendance", exact: true }).click();
  await expect(
    page.getByRole("tabpanel", { name: "Attendance", exact: true }),
  ).toContainText("Time well spent.");
  await page.waitForFunction(
    () => document.documentElement.scrollWidth <= innerWidth,
  );
  expect(errors).toEqual([]);
});
test("reduced motion keeps feature tabs immediate and unpinned", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("tab", { name: "Journal", exact: true }).click();
  await expect(
    page.getByRole("tab", { name: "Journal", exact: true }),
  ).toHaveAttribute("aria-selected", "true");
  await expect(page.locator(".pin-spacer")).toHaveCount(0);
});
test("DM Sans is used on homepage, login, workspace, and printed reports", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator(".download-site")).toHaveCSS(
    "font-family",
    '"DM Sans", sans-serif',
  );
  await expect(page.locator(".closing-content h2")).toHaveCSS(
    "font-style",
    "normal",
  );
  await page.goto("/web");
  await expect(page.locator(".web-welcome")).toHaveCSS(
    "font-family",
    '"DM Sans", sans-serif',
  );
  await page.getByRole("button", { name: /Open a local workspace/ }).click();
  await expect(page.locator("body")).toHaveCSS(
    "font-family",
    '"DM Sans", sans-serif',
  );
  await page.getByRole("button", { name: "Reports", exact: true }).click();
  await page.evaluate(() => {
    const open = window.open.bind(window);
    window.open = (...args) => {
      const popup = open(...args);
      if (popup)
        popup.print = () => {
          popup.document.documentElement.dataset.printed = "true";
        };
      return popup;
    };
  });
  const popupPromise = page.waitForEvent("popup");
  await page
    .getByRole("button", { name: "Preview & export PDF", exact: true })
    .first()
    .click();
  const popup = await popupPromise;
  await expect(popup.locator("h1")).toHaveText("Daily Time Record");
  await expect(popup.locator("html")).toHaveAttribute("data-printed", "true");
  await expect(popup.locator("body")).toHaveCSS(
    "font-family",
    '"DM Sans", sans-serif',
  );
  expect(
    await popup.evaluate(() => document.fonts.check('12px "DM Sans"')),
  ).toBe(true);
  expect(await popup.locator("style").textContent()).toContain("base64,");
  await popup.close();
});
