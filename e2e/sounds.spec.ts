import { test, expect } from "@playwright/test";

test("button sounds play on activation and the mute preference survives reload", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.addInitScript(() => {
    const NativeAudioContext = window.AudioContext;
    (window as any).__tapSounds = 0;
    window.AudioContext = class extends NativeAudioContext {
      createOscillator() {
        const oscillator = super.createOscillator();
        const start = oscillator.start.bind(oscillator);
        oscillator.start = (when?: number) => {
          (window as any).__tapSounds++;
          start(when);
        };
        return oscillator;
      }
    };
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Continue on this device" }).click();
  await expect(
    page.getByRole("button", { name: "Clock in", exact: true }),
  ).toBeVisible();
  const count = () =>
    page.evaluate(() => (window as any).__tapSounds as number);
  await expect.poll(count).toBeGreaterThan(0);
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  await page
    .getByRole("button", { name: "Button sounds: On", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Button sounds: Off", exact: true }),
  ).toBeVisible();
  const muted = await count();
  await page.getByRole("button", { name: "Toggle theme" }).click();
  expect(await count()).toBe(muted);
  await page.reload();
  await page.getByRole("button", { name: "Continue on this device" }).click();
  await expect(
    page.getByRole("button", { name: "Button sounds: Off", exact: true }),
  ).toBeVisible();
  expect(await count()).toBe(0);
  await page
    .getByRole("button", { name: "Button sounds: Off", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Button sounds: On", exact: true }),
  ).toBeVisible();
  const toggle = page.getByRole("button", { name: "Toggle theme" });
  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect.poll(count).toBeGreaterThan(0);
});
