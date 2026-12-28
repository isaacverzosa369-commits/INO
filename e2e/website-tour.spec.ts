import { test, expect } from "@playwright/test";

test("Quick start plays in view and supports sound, captions and chapter navigation", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const video = page.locator("#guide video");
  const controls = page.getByRole("group", { name: "Video controls" });
  await expect(video).toHaveJSProperty("paused", true);
  await page.getByRole("link", { name: "Quick start", exact: true }).click();
  await expect(video).toHaveJSProperty("muted", true);
  await expect
    .poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime))
    .toBeGreaterThan(0);
  await controls.getByRole("button", { name: "Unmute" }).click();
  await expect(video).toHaveJSProperty("muted", false);
  await controls.getByRole("button", { name: "English captions" }).click();
  await expect
    .poll(() =>
      video.evaluate((v: HTMLVideoElement) => v.textTracks[0].cues?.length),
    )
    .toBeGreaterThan(0);
  const replay = page.getByRole("button", {
    name: /Replay your day in Manila/,
  });
  await replay.click();
  await expect(replay).toHaveAttribute("aria-current", "time");
  await expect
    .poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime))
    .toBeGreaterThan(33);
  const leave = () =>
    page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  const enter = () =>
    video.evaluate((v) =>
      v.scrollIntoView({ block: "center", behavior: "instant" }),
    );
  await leave();
  await expect(video).toHaveJSProperty("paused", true);
  await enter();
  await expect(video).toHaveJSProperty("paused", false);
  await controls.getByRole("button", { name: "Pause video" }).click();
  await leave();
  await expect(video).not.toBeInViewport();
  await enter();
  await expect(video).toBeInViewport();
  await expect(video).toHaveJSProperty("paused", true);
});

test("Quick start on phones waits for a tap with reduced motion", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#guide");
  const video = page.locator("#guide video");
  await expect(video).toBeInViewport({ ratio: 0.8 });
  await expect(video).toHaveJSProperty("paused", true);
  await page.getByRole("button", { name: "Start walkthrough" }).click();
  await expect(video).toHaveJSProperty("paused", false);
  await page.getByRole("button", { name: /Replay your day in Manila/ }).click();
  await expect(video).toBeInViewport({ ratio: 0.8 });
  await expect
    .poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime))
    .toBeGreaterThan(33);
});

test("product tour, guide, and FAQs work with mouse and keyboard", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator(".feature-card")).toHaveCount(4);
  await expect(page.locator(".product-tour .tour-tabs")).toHaveCount(0);
  await page.locator("#feature-card-calendar").scrollIntoViewIfNeeded();
  await expect(
    page.getByRole("img", {
      name: "Example December 2026 calendar with December 23 selected",
    }),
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
    await page.locator(".hero-art .phone-companion").waitFor();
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
