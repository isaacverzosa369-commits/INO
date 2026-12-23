import { test, expect } from "@playwright/test";
test("full feature cards overlap and narrow like the reference", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  const tour = page.locator(".product-tour");
  await expect(tour).toHaveAttribute("data-stacked", "true");
  const first = page.locator("#feature-card-attendance"),
    last = page.locator("#feature-card-expenses");
  const initial = (await first.boundingBox())!.width;
  expect(initial).toBeGreaterThan(1100);
  const target = await page
    .locator("#feature-expenses")
    .evaluate((e) => e.getBoundingClientRect().top + scrollY - 144);
  await page.evaluate(
    (y) => window.scrollTo({ top: y, behavior: "instant" }),
    target,
  );
  await expect
    .poll(async () => (await first.boundingBox())!.width / initial)
    .toBeLessThan(0.94);
  await expect
    .poll(async () => Math.abs((await last.boundingBox())!.y - 144))
    .toBeLessThan(3);
  await expect
    .poll(async () => Math.abs((await first.boundingBox())!.y - 112))
    .toBeLessThan(3);
  await page.screenshot({ path: "artifacts/full-card-stack-desktop.png" });
  const links = page.getByRole("navigation", { name: "Explore INO features" });
  await expect(
    links.getByRole("link", { name: "Expenses", exact: true }),
  ).toHaveAttribute("aria-current", "step");
  const back = await page
    .locator("#feature-attendance")
    .evaluate((e) => e.getBoundingClientRect().top + scrollY - 360);
  await page.evaluate(
    (y) => window.scrollTo({ top: y, behavior: "instant" }),
    back,
  );
  await expect
    .poll(async () => (await first.boundingBox())!.width / initial)
    .toBeGreaterThan(0.995);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(tour).not.toHaveAttribute("data-stacked", "true");
  await expect(first).toHaveCSS("position", "relative");
  await links.getByRole("link", { name: "Journal", exact: true }).click();
  await expect
    .poll(async () =>
      Math.abs((await page.locator("#feature-journal").boundingBox())!.y - 128),
    )
    .toBeLessThan(8);
  await expect(page.locator("#feature-card-journal")).toContainText(
    "A day worth keeping.",
  );
  await page.waitForFunction(
    () => document.documentElement.scrollWidth <= innerWidth,
  );
  await page.screenshot({ path: "artifacts/full-card-mobile.png" });
  expect(errors).toEqual([]);
});
test("reduced motion keeps every feature card readable without stacking", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".feature-card")).toHaveCount(3);
  await expect(page.locator(".feature-card").first()).toHaveCSS(
    "position",
    "relative",
  );
  await page
    .getByRole("navigation", { name: "Explore INO features" })
    .getByRole("link", { name: "Journal", exact: true })
    .click();
  await expect(page.locator("#feature-card-journal")).toContainText(
    "A day worth keeping.",
  );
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
