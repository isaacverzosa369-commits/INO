import { test, expect } from "@playwright/test";
test("mobile welcome adapts to phone sizes and opens email and offline modes", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/web");
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await expect(button("Continue with email")).toBeVisible();
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [430, 932],
  ]) {
    await page.setViewportSize({ width, height });
    await expect(button("Create an account")).toBeInViewport({ ratio: 0.95 });
    await page.waitForTimeout(400);
    await page.screenshot({ path: "artifacts/welcome-" + width + ".png" });
  }
  await button("Continue with email").click();
  await expect(button("Sign in")).toBeVisible();
  await button("Back to welcome").click();
  await button("Continue on this device").click();
  await expect(button("Profile")).toBeVisible();
});
