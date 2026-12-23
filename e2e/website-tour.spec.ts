import { test, expect } from "@playwright/test";

test("product tour, guide, and FAQs work with mouse and keyboard", async ({
  page,
}) => {
  await page.goto("/");
  const features = page.getByRole("navigation", {
    name: "Explore INO features",
  });
  await features.getByRole("link", { name: "Journal", exact: true }).click();
  await expect(
    page.getByRole("heading", {
      name: "Keep the lessons, not just the hours.",
    }),
  ).toBeVisible();
  await features.getByRole("link", { name: "Journal", exact: true }).focus();
  await page.keyboard.press("Tab");
  await expect(
    features.getByRole("link", { name: "Expenses", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(
    page.locator("#feature-card-expenses").getByText("₱435", { exact: false }),
  ).toBeVisible();
  await page.getByRole("tab", { name: /Log your first day/ }).click();
  await expect(page.locator("#lesson-panel")).toContainText(
    "Clock in at the start of your day",
  );
  await page.getByRole("button", { name: "Mark as read", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Marked as read", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".guide-progress")).toContainText("1 / 4");
  await page.getByRole("tab", { name: /Keep a daily reflection/ }).click();
  await page.keyboard.press("ArrowDown");
  await expect(
    page.getByRole("tab", { name: /Bring your records together/ }),
  ).toBeFocused();
  await expect(page.locator("#lesson-panel")).toContainText(
    "Preview and export your PDF",
  );
  await page.getByText("Can I use INO in my browser?", { exact: true }).click();
  await expect(
    page.getByRole("region", {
      name: "Can I use INO in my browser?",
      exact: true,
    }),
  ).toContainText("Look for Web app in the footer");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Open menu", exact: true }).click();
  const menu = page.getByRole("navigation", { name: "Main navigation" });
  await expect(menu).toBeVisible();
  await menu.getByRole("link", { name: "Quick start", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Open menu", exact: true }),
  ).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator("#guide")).toBeInViewport();
});

test("website screenshots and layout at desktop and phone widths", async ({
  page,
}) => {
  for (const [width, height] of [
    [1440, 900],
    [1024, 768],
    [768, 1024],
    [390, 844],
    [320, 844],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await page.locator(".hero-mascot").waitFor();
    await expect(page.locator("body")).toHaveCSS(
      "background-color",
      "rgb(250, 250, 248)",
    );
    await expect(page.locator("html")).toHaveCSS("color-scheme", "light");
    await page.evaluate(() => document.fonts.ready);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(
      page.getByRole("heading", { name: "Your internship. All together." }),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    for (const section of ["#features", "#guide", "#sync", "#faq"]) {
      await page.locator(section).scrollIntoViewIfNeeded();
      expect(
        await page
          .locator(section)
          .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
      ).toBe(true);
    }
    if (width === 1440 || width === 390) {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({
        path: `artifacts/website-video-${width}.png`,
        fullPage: true,
      });
    }
  }
});
