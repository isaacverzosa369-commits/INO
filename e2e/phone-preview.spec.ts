import { test, expect } from "@playwright/test";
test("landing page phone fits its screen at each breakpoint", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const phone = page.locator(".hero-art .phone");
  await expect(phone).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  for (const width of [320, 390, 768, 1440, 1600]) {
    await page.setViewportSize({ width, height: 900 });
    const box = await phone.boundingBox();
    expect(box!.width).toBeGreaterThan(width >= 1440 ? 220 : 155);
    expect(box!.x + box!.width).toBeLessThanOrEqual(width);
    const tiles = await phone.locator(".preview-tiles").boundingBox();
    const dock = await phone.locator(".preview-nav span").boundingBox();
    expect(tiles!.y + tiles!.height).toBeLessThan(dock!.y);
    if (width === 390)
      await page
        .locator(".hero-art")
        .screenshot({ path: "artifacts/phone-small.png" });
    if (width === 1440)
      await page
        .locator(".hero-art")
        .screenshot({ path: "artifacts/phone-hero.png" });
    if (width === 1440 || width === 390)
      await phone.screenshot({ path: "artifacts/phone-" + width + ".png" });
  }
});
test("hover reveals the screen and leaving restores the cat", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const cat = page.locator(".phone-companion");
  const hero = page.locator(".hero-art");
  const button = page.locator(".phone-reveal");
  await expect(cat).toBeVisible();
  await page.waitForTimeout(1300);
  await hero.screenshot({ path: "artifacts/phone-rest.png" });
  await button.hover();
  await expect(cat).toHaveCSS("opacity", "0");
  await page.waitForTimeout(300);
  await hero.screenshot({ path: "artifacts/phone-hover.png" });
  await page.mouse.move(1, 1);
  await expect(cat).toHaveCSS("opacity", "1");
  await button.focus();
  await page.keyboard.press("Enter");
  await expect(cat).toHaveCSS("opacity", "0");
  await page.keyboard.press("Escape");
  await expect(cat).toHaveCSS("opacity", "1");
});
test("touch toggles preview", async ({ browser, baseURL }) => {
  const page = await browser.newPage({
    baseURL,
    viewport: { width: 375, height: 812 },
    hasTouch: true,
    isMobile: true,
  });
  await page.goto("/");
  const button = page.locator(".phone-reveal");
  await button.tap();
  await expect(page.locator(".phone-companion")).toHaveCSS("opacity", "0");
  await button.tap();
  await expect(page.locator(".phone-companion")).toHaveCSS("opacity", "1");
  await page.close();
});
