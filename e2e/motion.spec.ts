import { test, expect } from "@playwright/test";

for (const reduced of [false, true]) {
  test("workspace motion with reduced motion " + reduced, async ({ page }) => {
    await page.emulateMedia({
      reducedMotion: reduced ? "reduce" : "no-preference",
    });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/web");
    const button = (name: string) =>
      page.getByRole("button", { name, exact: true });
    await button("Continue with email").waitFor();
    await page.evaluate(() => {
      const log = (name: string) => sessionStorage.setItem(name, "seen");
      document.addEventListener("animationstart", (e) => log(e.animationName));
      const animate = Element.prototype.animate;
      Element.prototype.animate = function (frames, options) {
        if (
          Array.isArray(frames) &&
          frames.some((frame) => frame.scale === "0.97")
        )
          log("press");
        return animate.call(this, frames, options);
      };
    });
    await button("Continue with email").click();
    await button("Back to welcome").click();
    await button("Continue on this device").click();
    await button("Profile").waitFor();
    const skip = button("Skip tutorial");
    if (await skip.isVisible()) await skip.click();
    await page.evaluate(() => sessionStorage.removeItem("FadeInDown"));
    await button("Calendar").click({ timeout: 4000 });
    await expect(page).toHaveURL(/calendar/);
    await page.waitForTimeout(400);
    const seen = await page.evaluate(() => Object.keys(sessionStorage));
    for (const name of ["press", "FadeInRight", "FadeInDown"]) {
      expect(seen.includes(name), name).toBe(!reduced);
    }
  });
}
