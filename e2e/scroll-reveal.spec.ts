import { test, expect } from "@playwright/test";
test("homepage text reveals once on scroll", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const heading = page.locator("main h2").first();
  await expect(heading).toHaveAttribute("data-revealed", "false");
  await expect(heading.locator(".reveal-line-inner").first()).toHaveCSS(
    "opacity",
    "0",
  );
  await heading.scrollIntoViewIfNeeded();
  await expect(heading).toHaveAttribute("data-revealed", "true");
  await expect(heading.locator(".reveal-line-inner").first()).toHaveCSS(
    "opacity",
    "1",
  );
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(heading).toHaveAttribute("data-revealed", "true");
  await page.waitForFunction(
    () => document.documentElement.scrollWidth <= innerWidth,
  );
});
test("reduced motion and missing observer keep text readable", async ({
  browser,
}) => {
  const reduced = await browser.newContext({ reducedMotion: "reduce" });
  const p = await reduced.newPage();
  await p.goto("/");
  await expect(p.locator("main h2").first()).toHaveCSS("opacity", "1");
  await expect(p.locator("[data-revealed='false']")).toHaveCount(0);
  await reduced.close();
  const fallback = await browser.newContext();
  const q = await fallback.newPage();
  await q.addInitScript(() => {
    Object.defineProperty(window, "IntersectionObserver", { value: undefined });
  });
  await q.goto("/");
  await expect(q.locator("main h2").first()).toHaveCSS("opacity", "1");
  await expect(q.locator("[data-revealed='false']")).toHaveCount(0);
  await fallback.close();
});
