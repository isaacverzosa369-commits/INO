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
    expect(box!.x + box!.width).toBeLessThanOrEqual(width);
    const tiles = await phone.locator(".preview-tiles").boundingBox();
    const dock = await phone.locator(".preview-nav span").boundingBox();
    expect(tiles!.y + tiles!.height).toBeLessThan(dock!.y);
    if (width === 1440)
      await page
        .locator(".hero-art")
        .screenshot({ path: "artifacts/phone-hero.png" });
    if (width === 1440 || width === 390)
      await phone.screenshot({ path: "artifacts/phone-" + width + ".png" });
  }
});
