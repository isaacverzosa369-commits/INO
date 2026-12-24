import { test, expect } from "@playwright/test";
test("showcase gallery, pause, phone selection and web link work", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  const section = page.locator(".product-showcase");
  await section.scrollIntoViewIfNeeded();
  await expect(section.locator(".showcase-poster")).toHaveCount(8);
  const pause = page.getByRole("button", {
    name: "Pause previews",
    exact: true,
  });
  await pause.click();
  await expect(
    page.getByRole("button", { name: "Play previews", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(section.locator(".showcase-track")).toHaveCSS(
    "animation-play-state",
    "paused",
  );
  const calendar = section.getByRole("button", { name: /04 Calendar/ });
  await calendar.click();
  await expect(calendar).toHaveAttribute("aria-pressed", "true");
  await expect(section.locator(".showcase-phone-screen")).toContainText(
    "A month in view.",
  );
  await page.screenshot({ path: "artifacts/showcase-phone-desktop.png" });
  await expect(
    section.getByRole("link", { name: "Explore the web app" }),
  ).toHaveAttribute("href", "/web");
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForFunction(
      () => document.documentElement.scrollWidth <= innerWidth,
    );
  }
  await section.locator(".showcase-web").scrollIntoViewIfNeeded();
  await page.screenshot({ path: "artifacts/showcase-web-desktop.png" });
  await page.setViewportSize({ width: 390, height: 844 });
  await section.locator(".showcase-experience").scrollIntoViewIfNeeded();
  await page.screenshot({ path: "artifacts/showcase-mobile.png" });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(section.locator(".showcase-track")).toHaveCSS(
    "animation-name",
    "none",
  );
  await expect(section.locator(".showcase-gallery")).toHaveCSS(
    "overflow-x",
    "auto",
  );
});
