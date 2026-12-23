import { test, expect } from "@playwright/test";
test("FAQ opens, closes and reverses smoothly with keyboard support", async ({
  page,
}) => {
  await page.goto("/");
  const question = page.getByRole("button", {
    name: "What is INO?",
    exact: true,
  });
  const panel = page.getByRole("region", {
    name: "What is INO?",
    exact: true,
    includeHidden: true,
  });
  await question.scrollIntoViewIfNeeded();
  await expect(question).toHaveAttribute("aria-expanded", "false");
  await expect(panel).toHaveCSS("height", "0px");
  await question.click();
  await expect(question).toHaveAttribute("aria-expanded", "true");
  await expect(panel).toHaveCSS("opacity", "1");
  await expect(panel).not.toHaveAttribute("inert");
  await question.click();
  await expect(panel).toHaveCSS("height", "0px");
  await question.focus();
  await page.keyboard.press("Enter");
  await expect(question).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Space");
  await expect(question).toHaveAttribute("aria-expanded", "false");
  await question.click();
  await question.click();
  await expect(panel).toHaveCSS("height", "0px");
  await page.setViewportSize({ width: 390, height: 844 });
  await question.scrollIntoViewIfNeeded();
  await question.click();
  await expect(panel).toHaveCSS("opacity", "1");
  await page.screenshot({ path: "artifacts/faq-mobile.png" });
});
test("footer uses the full page width and its links scroll smoothly", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  const footer = page.locator("footer.site-footer");
  await footer.scrollIntoViewIfNeeded();
  await expect(footer).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(page.locator("html")).toHaveCSS("scroll-behavior", "smooth");
  await page.screenshot({ path: "artifacts/footer-desktop.png" });
  await footer.getByRole("link", { name: /Back to the top/ }).click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(180);
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await footer.scrollIntoViewIfNeeded();
    await page.waitForFunction(
      () => document.documentElement.scrollWidth <= innerWidth,
    );
    await expect(footer.getByRole("link", { name: /Web app/ })).toBeVisible();
  }
  await page.screenshot({ path: "artifacts/footer-mobile.png" });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("html")).toHaveCSS("scroll-behavior", "auto");
  await expect(page.locator(".faq-answer").first()).toHaveCSS(
    "transition-duration",
    "0s",
  );
});
