import { test, expect } from "@playwright/test";
test("phone cards stack after their full content scrolls into view", async ({
  page,
}) => {
  for (const [width, height] of [
    [390, 844],
    [320, 640],
    [390, 664],
    [1440, 1000],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await expect(page.locator(".product-tour")).toHaveAttribute(
      "data-stacked",
      "true",
    );
    const card = page.locator("#feature-card-journal");
    const top = await card.evaluate((e) => parseFloat(getComputedStyle(e).top));
    const target = await page
      .locator("#feature-journal")
      .evaluate((e, top) => e.getBoundingClientRect().top + scrollY - top, top);
    await page.evaluate(
      (y) => window.scrollTo({ top: y, behavior: "instant" }),
      target,
    );
    await expect
      .poll(async () => Math.abs((await card.boundingBox())!.y - top))
      .toBeLessThan(4);
    await expect
      .poll(
        async () =>
          await page
            .locator("#feature-card-attendance")
            .evaluate((e) => getComputedStyle(e).transform),
      )
      .not.toBe("none");
    await page.waitForFunction(
      () => document.documentElement.scrollWidth <= innerWidth,
    );
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".product-tour")).not.toHaveAttribute(
    "data-stacked",
    "true",
  );
  await expect(page.locator(".feature-card").first()).toHaveCSS(
    "position",
    "relative",
  );
});
